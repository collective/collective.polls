### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-xeu -o pipefail -O inherit_errexit -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))
GIT_FOLDER=$(CURRENT_DIR)/.git

# repoplone needs Python 3.11 or later, and calls uv itself. Drop UV_PYTHON,
# the version under test in CI, so it decides neither the Python that runs
# repoplone nor the environment its uv looks for.
REPOSITORY_SETTINGS := $(shell env -u UV_PYTHON uvx --python 3.12 --prerelease=allow --from "repoplone>=2.0.0a5" repoplone settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# $(call component,<component name>,<key>): one value of a component
component = $(call setting,.components[] | select(.name == "$(1)") | .$(2))

PROJECT_NAME := $(call setting,.name)
STACK_NAME=${PROJECT_NAME}

IMAGE_NAME_PREFIX := $(call setting,.container_images_prefix)
IMAGE_NAME_SEPARATOR := -
IMAGE_NAME_PREFIX_WITH_SEPARATOR := $(IMAGE_NAME_PREFIX)$(IMAGE_NAME_SEPARATOR)
IMAGE_TAG ?= latest

# The local stack of docker-compose.yml: its hostnames, and the frontends it
# starts, as profiles
export STACK_BASE_HOSTNAME ?= $(PROJECT_NAME).localhost
export STACK_VOLTO_HOSTNAME ?= $(STACK_BASE_HOSTNAME)
export STACK_AURORA_HOSTNAME ?= aurora.$(STACK_BASE_HOSTNAME)
STACK_PROFILES ?= volto aurora
COMPOSE := docker compose -f docker-compose.yml $(foreach profile,$(STACK_PROFILES),--profile $(profile))

# Environment variables to be exported. The backend's Plone version is set in
# its Makefile, which is the one place it is written.
export PLONE_VERSION := $(shell sed -n 's/^export PLONE_VERSION := //p' $(CURRENT_DIR)/backend/Makefile)
export VOLTO_VERSION := $(call component,volto,volto_version)
export AURORA_VERSION := $(call component,aurora,base_package_version)

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

.PHONY: all
all: install

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help: ## This help message
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "Debug settings"
	@echo "PROJECT_NAME: $(PROJECT_NAME)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "VOLTO_VERSION: $(VOLTO_VERSION)"
	@echo "AURORA_VERSION: $(AURORA_VERSION)"
	@echo "IMAGE_NAME_PREFIX: $(IMAGE_NAME_PREFIX)"

###########################################
# Volto frontend (port 3000)
###########################################
.PHONY: volto-install
volto-install:  ## Install the Volto frontend
	$(MAKE) -C "./volto/" install

.PHONY: volto-build
volto-build:  ## Build the Volto frontend
	$(MAKE) -C "./volto/" build

.PHONY: volto-start
volto-start:  ## Start the Volto frontend on port 3000
	$(MAKE) -C "./volto/" start

.PHONY: volto-test
volto-test:  ## Test the Volto add-on and the core
	@echo "Test Volto"
	$(MAKE) -C "./volto/" ci-test

###########################################
# Aurora frontend (port 3100)
###########################################
.PHONY: aurora-install
aurora-install:  ## Install the Aurora frontend
	$(MAKE) -C "./aurora/" install

.PHONY: aurora-build
aurora-build:  ## Build the Aurora frontend
	$(MAKE) -C "./aurora/" build

.PHONY: aurora-start
aurora-start:  ## Start the Aurora frontend on port 3100
	$(MAKE) -C "./aurora/" start

.PHONY: aurora-test
aurora-test:  ## Test the Aurora add-on
	@echo "Test Aurora"
	$(MAKE) -C "./aurora/" ci-test

###########################################
# Backend: collective.polls
###########################################
.PHONY: backend-install
backend-install:  ## Create virtualenv and install Plone with collective.polls
	$(MAKE) -C "./backend/" install
	$(MAKE) backend-create-site

.PHONY: backend-build
backend-build:  ## Build the backend
	$(MAKE) -C "./backend/" install

.PHONY: backend-create-site
backend-create-site: ## Create a Plone site with the demo content of the Volto frontend
	$(MAKE) -C "./backend/" create-site

.PHONY: backend-start
backend-start: ## Start the Plone backend on port 8080
	$(MAKE) -C "./backend/" start

.PHONY: backend-test
backend-test:  ## Test the backend
	@echo "Test backend"
	$(MAKE) -C "./backend/" test

###########################################
# Environment
###########################################
.PHONY: install
install:  ## Install the backend and the frontends
	@echo "Install Backend & Frontends"
	$(MAKE) backend-install
	$(MAKE) volto-install
	$(MAKE) aurora-install

.PHONY: clean
clean:  ## Clean installation
	@echo "Clean installation"
	$(MAKE) -C "./backend/" clean
	$(MAKE) -C "./volto/" clean
	$(MAKE) -C "./aurora/" clean

###########################################
# QA
###########################################
.PHONY: format
format:  ## Format codebase
	@echo "Format the codebase"
	$(MAKE) -C "./backend/" format
	$(MAKE) -C "./volto/" format
	$(MAKE) -C "./aurora/" format

.PHONY: lint
lint:  ## Lint codebase
	@echo "Lint the codebase"
	$(MAKE) -C "./backend/" lint
	$(MAKE) -C "./volto/" lint
	$(MAKE) -C "./aurora/" lint

.PHONY: check
check:  format lint ## Lint and Format codebase

###########################################
# i18n
###########################################
.PHONY: i18n
i18n:  ## Update locales
	@echo "Update locales"
	$(MAKE) -C "./backend/" i18n
	$(MAKE) -C "./volto/" i18n
	$(MAKE) -C "./aurora/" i18n

###########################################
# Documentation
###########################################
.PHONY: docs-install
docs-install:  ## Install the documentation toolchain
	@echo "$(GREEN)==> Install documentation requirements$(RESET)"
	$(MAKE) -C "./backend/" install-docs

.PHONY: docs-build
docs-build:  ## Build the documentation, warnings as errors
	$(MAKE) -C "./docs/" html SPHINXOPTS="-W"

.PHONY: docs-livehtml
docs-livehtml:  ## Build the documentation with live-reload in the browser
	$(MAKE) -C "./docs/" livehtml

.PHONY: docs-clean
docs-clean:  ## Remove the documentation build
	$(MAKE) -C "./docs/" clean

.PHONY: docs-screenshots
docs-screenshots:  ## Capture both frontends' screenshots and compose the comparisons; needs the backend, Volto, Aurora and the composed Storybook running
	$(MAKE) -C "./docs/" screenshots

###########################################
# Testing
###########################################
.PHONY: test
test: backend-test volto-test aurora-test ## Test codebase

###########################################
# Container images
###########################################
.PHONY: build-images
build-images: backend-build-images ## Build the container images of the backend and the frontends
	@echo "Build"
	$(MAKE) -C "./volto/" build-image
	$(MAKE) -C "./aurora/" build-image

.PHONY: backend-build-images
backend-build-images: ## Build the container images of the backend: production, and acceptance
	@echo "Build the backend images"
	@DOCKER_BUILDKIT=1 docker build . -t $(call component,backend,image_name):$(IMAGE_TAG) -f backend/Dockerfile --build-arg PLONE_VERSION=$(PLONE_VERSION)
	@DOCKER_BUILDKIT=1 docker build . -t $(IMAGE_NAME_PREFIX_WITH_SEPARATOR)backend:acceptance -f backend/Dockerfile.acceptance --build-arg PLONE_VERSION=$(PLONE_VERSION)

###########################################
# Local Stack
###########################################
.PHONY: stack-build
stack-build: ## Local Stack: Build the images from this checkout
	@echo "Build the images of the local Docker stack"
	@$(COMPOSE) build

.PHONY: stack-create-site
stack-create-site: ## Local Stack: Create the site Plone, with the demo content
	@echo "Create a new site in the local Docker stack"
	@echo "(Stack must not be running already.)"
	@$(COMPOSE) run --build --rm backend ./docker-entrypoint.sh create-site

.PHONY: stack-start
stack-start: ## Local Stack: Start Services
	@echo "Start local Docker stack"
	@$(COMPOSE) up -d --build
ifneq (,$(filter volto,$(STACK_PROFILES)))
	@echo "Now visit: http://$(STACK_VOLTO_HOSTNAME)"
endif
ifneq (,$(filter aurora,$(STACK_PROFILES)))
	@echo "Now visit: http://$(STACK_AURORA_HOSTNAME)"
endif

.PHONY: stack-status
stack-status: ## Local Stack: Check Status
	@echo "Check the status of the local Docker stack"
	@$(COMPOSE) ps

.PHONY: stack-stop
stack-stop: ## Local Stack: Stop Services
	@echo "Stop local Docker stack"
	@$(COMPOSE) stop

.PHONY: stack-rm
stack-rm: ## Local Stack: Remove Services and Volumes
	@echo "Remove local Docker stack"
	@$(COMPOSE) down
	@echo "Remove local volume data"
	@docker volume rm $(PROJECT_NAME)_vol-site-data

###########################################
# Acceptance
###########################################
# Both frontends run their acceptance tests against the same acceptance
# backend, on port 55001. The backend's layer is the one of the frontend under
# test: `demo.testing.VOLTO_ACCEPTANCE_TESTING` for Volto, and
# `demo.testing.AURORA_ACCEPTANCE_TESTING` for Aurora.
.PHONY: acceptance-backend-start
acceptance-backend-start: ## Start the acceptance backend on port 55001, with the Volto layer
	@echo "Start acceptance backend"
	$(MAKE) -C "./backend/" acceptance-backend-start

.PHONY: acceptance-backend-start-aurora
acceptance-backend-start-aurora: ## Start the acceptance backend on port 55001, with the Aurora layer
	@echo "Start acceptance backend for Aurora"
	$(MAKE) -C "./backend/" acceptance-backend-start-aurora

.PHONY: acceptance-volto-dev-start
acceptance-volto-dev-start: ## Start the Volto frontend for acceptance tests
	@echo "Start acceptance Volto frontend"
	$(MAKE) -C "./volto/" acceptance-frontend-dev-start

.PHONY: acceptance-volto-test
acceptance-volto-test: ## Start the Volto acceptance tests (Playwright) in interactive mode
	@echo "Start Volto acceptance tests in interactive mode"
	$(MAKE) -C "./volto/" acceptance-test

.PHONY: acceptance-aurora-dev-start
acceptance-aurora-dev-start: ## Start the Aurora frontend for acceptance tests
	@echo "Start acceptance Aurora frontend"
	$(MAKE) -C "./aurora/" acceptance-frontend-dev-start

.PHONY: acceptance-aurora-test
acceptance-aurora-test: ## Start the Aurora acceptance tests (Playwright) in interactive mode
	@echo "Start Aurora acceptance tests in interactive mode"
	$(MAKE) -C "./aurora/" acceptance-test

.PHONY: ci-acceptance-test
ci-acceptance-test: ## Run the acceptance tests of both frontends in CI mode
	@echo "Run acceptance tests in CI mode"
	$(MAKE) -C "./volto/" ci-acceptance-test
	$(MAKE) -C "./aurora/" ci-acceptance-test

############################################
# Storybook
############################################
# The Aurora app's Storybook shows the Volto app's as a reference: one
# Storybook for the core and both add-ons. Each builds with its own app's
# Storybook, bundler and React.
STORYBOOK_BUILD_DIR := $(CURRENT_DIR)/.storybook-build

.PHONY: storybook-build
storybook-build: ## Build the Storybooks of both apps, composed, in .storybook-build
	@echo "$(GREEN)==> Build the Storybooks of both apps$(RESET)"
	rm -rf $(STORYBOOK_BUILD_DIR)
	VOLTO_STORYBOOK_URL=./volto $(MAKE) -C "./aurora/" storybook-build STORYBOOK_BUILD_DIR=$(STORYBOOK_BUILD_DIR)
	$(MAKE) -C "./volto/" storybook-build STORYBOOK_BUILD_DIR=$(STORYBOOK_BUILD_DIR)/volto

.PHONY: storybook-test
storybook-test: ## Test every story of both Storybooks, built in .storybook-build (render, play function, accessibility)
	$(MAKE) -C "./aurora/" storybook-test STORYBOOK_BUILD_DIR=$(STORYBOOK_BUILD_DIR)
