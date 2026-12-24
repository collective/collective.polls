### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))

# Recipe snippets for reuse

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

GIT_FOLDER=$(CURRENT_DIR)/.git

# Settings of the repository, from repository.toml
REPOPLONE ?= uvx --prerelease=allow repoplone
REPOSITORY_SETTINGS := $(shell $(REPOPLONE) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# This folder is the `aurora` component
COMPONENT := .components[] | select(.name == "aurora")

# The Aurora add-on of the component
ADDON_NAME := $(call setting,.packages[] | select(.type == "node-aurora" and (.components | index("aurora"))) | .name)
IMAGE_TAG=latest
IMAGE_NAME=$(call setting,$(COMPONENT) | .image_name):$(IMAGE_TAG)

# Environment variables to be exported
export AURORA_VERSION := $(call setting,$(COMPONENT) | .base_package_version)
export PLONE_VERSION := $(call setting,.components[] | select(.name == "backend") | .base_package_version)

DOCKER_IMAGE=plone/server-dev:${PLONE_VERSION}

# The Plone site of the demo project in `../backend`, with its aurora profile
PLONE_API_PATH ?= http://localhost:8080/Plone

.PHONY: help
help: ## Show this help
	@echo -e "$$(grep -hE '^\S+:.*##' $(MAKEFILE_LIST) | sed -e 's/:.*##\s*/:/' -e 's/^\(.\+\):\(.*\)/\\x1b[36m\1\\x1b[m:\2/' | column -c2 -t -s :)"

# Dev Helpers

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "AURORA_VERSION: $(AURORA_VERSION)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "ADDON_NAME: $(ADDON_NAME)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"

.PHONY: install
install: ## Installs the add-on in a development environment
	@echo "$(GREEN)Install$(RESET)"
	pnpm install
	$(MAKE) build-deps

# The add-on imports the shared core from its build, which a fresh checkout
# does not have.
../packages/polls/dist: $(shell find ../packages/polls/src -type f)
	pnpm --filter @plone-collective/polls build

.PHONY: build-deps
build-deps: ../packages/polls/dist ## Build dependencies

# Plone Aurora core overlay

CORE_REPOSITORY ?= https://github.com/plone/aurora.git
CORE_BRANCH ?= main

.PHONY: core
core: ## Check out Plone Aurora in core/, and develop against it instead of the released packages
	@echo "$(GREEN)Check out Plone Aurora $(CORE_BRANCH) in core/$(RESET)"
	test -d core || git clone --filter=blob:none --branch $(CORE_BRANCH) $(CORE_REPOSITORY) core
	pnpm install
	$(MAKE) build-core

.PHONY: build-core
build-core: ## Build the packages of the Plone Aurora checkout in core/
	@test -d core || (echo "$(RED)No core/ checkout. Run make core first.$(RESET)" && exit 1)
	pnpm --filter './core/packages/*' --if-present run build
	pnpm --filter @plone/controlpanels build:css

.PHONY: remove-core
remove-core: ## Remove the core/ checkout, and use the released packages again
	rm -rf core
	pnpm install

.PHONY: start
start: build-deps ## Starts Plone Aurora on port 3100 against the backend's site, reloading the add-on on changes
	PLONE_API_PATH=$(PLONE_API_PATH) pnpm start

.PHONY: build
build: build-deps ## Build a production bundle for distribution of the project with the add-on
	pnpm build

.PHONY: typecheck
typecheck: ## Check the types of the app and the add-on
	pnpm typecheck

# Plone Aurora has no message extraction: the add-on keeps its catalogs in
# `locales/<language>/common.json` by hand. Check they are in sync.
.PHONY: i18n
i18n: ## Check the translations of the add-on
	pnpm i18n

.PHONY: ci-i18n
ci-i18n: ## Check the translations of the add-on in CI
	pnpm i18n

.PHONY: format
format: ## Format codebase
	pnpm prettier:fix
	pnpm lint:fix
	pnpm stylelint:fix

.PHONY: lint
lint: ## Lint, or catch and remove problems, in code base
	pnpm lint
	pnpm prettier
	pnpm stylelint --allow-empty-input

.PHONY: test
test: ## Run unit tests
	pnpm test

.PHONY: ci-test
ci-test: ## Run unit tests in CI
	CI=1 pnpm test --run

.PHONY: backend-docker-start
backend-docker-start:	## Starts a Docker-based backend for development
	@echo "$(GREEN)==> Start Docker-based Plone Backend$(RESET)"
	docker run -it --rm --name=backend -p 8080:8080 -e SITE=Plone $(DOCKER_IMAGE)

## Storybook
# The guides, the core's stories and the Aurora add-on's. The repository's
# `make storybook-start` and `make storybook-build` add the Volto app's
# Storybook to it. The core is read from its build, so `build-deps` comes first.
STORYBOOK_BUILD_DIR ?= $(CURRENT_DIR)/.storybook-build
# Options of `storybook dev`, such as `--ci --no-open`
STORYBOOK_ARGS ?=

.PHONY: storybook-start
storybook-start: build-deps ## Start Storybook server on port 6106
	@echo "$(GREEN)==> Start Storybook$(RESET)"
	pnpm run storybook $(STORYBOOK_ARGS)

.PHONY: storybook-build
storybook-build: build-deps ## Build Storybook
	@echo "$(GREEN)==> Build Storybook$(RESET)"
	pnpm run storybook-build -o $(STORYBOOK_BUILD_DIR)

.PHONY: storybook-test
storybook-test: ## Test every story of the built Storybook (render, play function, accessibility)
	@echo "$(GREEN)==> Test the stories$(RESET)"
	pnpm exec playwright install chromium
	pnpm run storybook-test $(STORYBOOK_BUILD_DIR)

## Acceptance
.PHONY: acceptance-frontend-dev-start
acceptance-frontend-dev-start: build-deps ## Start acceptance frontend in development mode
	PLONE_API_PATH=http://127.0.0.1:55001/plone pnpm start

.PHONY: acceptance-frontend-prod-start
acceptance-frontend-prod-start: build-deps ## Start acceptance frontend in production mode
	pnpm build && PLONE_API_PATH=http://127.0.0.1:55001/plone pnpm start:prod

.PHONY: acceptance-backend-start
acceptance-backend-start: ## Start backend acceptance server with the Aurora layer
	$(MAKE) -C $(CURRENT_DIR)/../backend acceptance-backend-start-aurora

.PHONY: ci-acceptance-backend-start
ci-acceptance-backend-start: ## Start backend acceptance server with the Aurora layer, headless for CI
	$(MAKE) -C $(CURRENT_DIR)/../backend acceptance-backend-start-aurora

## Acceptance tests (Playwright)
.PHONY: install-acceptance
install-acceptance: ## Install the Playwright browsers used by the acceptance tests
	pnpm exec playwright install --with-deps chromium

.PHONY: acceptance-test
acceptance-test: ## Start the acceptance tests in interactive (UI) mode
	pnpm exec playwright test --ui

.PHONY: ci-acceptance-test
ci-acceptance-test: ## Run the acceptance tests in headless mode for CI
	pnpm exec playwright test --reporter=list,html

.PHONY: build-image
build-image:  ## Build Docker Image
	@DOCKER_BUILDKIT=1 docker build .. -t $(IMAGE_NAME) -f Dockerfile --build-arg AURORA_VERSION=$(AURORA_VERSION)
