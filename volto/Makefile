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

# Settings of the repository, from repository.toml
REPOPLONE ?= uvx --prerelease=allow repoplone
REPOSITORY_SETTINGS := $(shell $(REPOPLONE) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# This folder is the `volto` component
COMPONENT := .components[] | select(.name == "volto")

# The Volto add-on of the component
ADDON_NAME := $(call setting,.packages[] | select(.type == "node-volto" and (.components | index("volto"))) | .name)
IMAGE_TAG=latest
IMAGE_NAME=$(call setting,$(COMPONENT) | .image_name):$(IMAGE_TAG)

# Environment variables to be exported
export VOLTO_VERSION := $(call setting,$(COMPONENT) | .volto_version)
export PLONE_VERSION := $(call setting,.components[] | select(.name == "backend") | .base_package_version)

DOCKER_IMAGE=plone/server-dev:${PLONE_VERSION}

# The Plone site of the demo project in `../backend`, with collective.polls
PLONE_API_PATH ?= http://localhost:8080/Plone
# The Plone site of the acceptance server of the demo project, in
# `../backend`. The tests call it directly; the frontend reaches it through its
# proxy, as in production.
API_PATH ?= http://127.0.0.1:55001/plone
ACCEPTANCE_PROXY_TO ?= http://localhost:55001/plone

.PHONY: help
help: ## Show this help
	@echo -e "$$(grep -hE '^\S+:.*##' $(MAKEFILE_LIST) | sed -e 's/:.*##\s*/:/' -e 's/^\(.\+\):\(.*\)/\\x1b[36m\1\\x1b[m:\2/' | column -c2 -t -s :)"

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "VOLTO_VERSION: $(VOLTO_VERSION)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "ADDON_NAME: $(ADDON_NAME)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"

# Dev Helpers
.PHONY: clean
clean: ## Clean environment
	@echo "$(RED)==> Cleaning Volto core and node_modules$(RESET)"
	rm -rf core node_modules

.PHONY: install
install: ## Installs the add-on in a development environment
	@echo "$(GREEN)Install$(RESET)"
	pnpm dlx mrs-developer missdev --no-config --fetch-https
	pnpm i
	$(MAKE) build-deps

.PHONY: start
start: build-deps ## Starts Volto on port 3000, allowing reloading of the add-on during development
	RAZZLE_DEV_PROXY_API_PATH=$(PLONE_API_PATH) pnpm start

.PHONY: build
build: build-deps ## Build a production bundle for distribution of the project with the add-on
	pnpm build

core/packages/registry/dist: $(shell find core/packages/registry/src -type f)
	pnpm --filter @plone/registry build

core/packages/components/dist: $(shell find core/packages/components/src -type f)
	pnpm --filter @plone/components build

../packages/polls/dist: $(shell find ../packages/polls/src -type f)
	pnpm --filter @plone-collective/polls build

.PHONY: build-deps
build-deps: core/packages/registry/dist core/packages/components/dist ../packages/polls/dist ## Build dependencies

.PHONY: i18n
i18n: ## Sync i18n
	pnpm --filter $(ADDON_NAME) i18n

.PHONY: ci-i18n
ci-i18n: ## Check if i18n is not synced
	pnpm --filter $(ADDON_NAME) i18n && git diff -G'^[^\"POT]' --exit-code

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
	pnpm typecheck

.PHONY: typecheck
typecheck: ## Type check the add-on with tsc
	pnpm typecheck

.PHONY: test
test: ## Run unit tests
	pnpm test

.PHONY: ci-test
ci-test: ## Run unit tests in CI
	# Unit Tests need the i18n to be built
	VOLTOCONFIG=$(CURRENT_DIR)/volto.config.js pnpm --filter @plone/volto i18n
	CI=1 pnpm run test

.PHONY: backend-docker-start
backend-docker-start:	## Starts a Docker-based backend for development
	@echo "$(GREEN)==> Start Docker-based Plone Backend$(RESET)"
	docker run -it --rm --name=backend -p 8080:8080 -e SITE=Plone $(DOCKER_IMAGE)

## Storybook
# The Volto add-on's stories. The repository's `make storybook-start` and
# `make storybook-build` show them in the Aurora app's Storybook too.
STORYBOOK_BUILD_DIR ?= $(CURRENT_DIR)/.storybook-build
# Options of `storybook dev`, such as `--ci --no-open`
STORYBOOK_ARGS ?=

.PHONY: storybook-start
storybook-start: ## Start Storybook server on port 6006
	@echo "$(GREEN)==> Start Storybook$(RESET)"
	pnpm run storybook $(STORYBOOK_ARGS)

.PHONY: storybook-build
storybook-build: ../packages/polls/dist ## Build Storybook
	@echo "$(GREEN)==> Build Storybook$(RESET)"
	mkdir -p $(STORYBOOK_BUILD_DIR)
	pnpm run storybook-build -o $(STORYBOOK_BUILD_DIR)

## Acceptance
.PHONY: acceptance-frontend-dev-start
acceptance-frontend-dev-start: build-deps ## Start acceptance frontend in development mode
	RAZZLE_DEV_PROXY_API_PATH=$(ACCEPTANCE_PROXY_TO) pnpm start

.PHONY: acceptance-frontend-prod-start
acceptance-frontend-prod-start: ## Start acceptance frontend in production mode
	pnpm build && RAZZLE_DEV_PROXY_API_PATH=$(ACCEPTANCE_PROXY_TO) pnpm start:prod

.PHONY: acceptance-backend-start
acceptance-backend-start: ## Start backend acceptance server
	$(MAKE) -C $(CURRENT_DIR)/../backend acceptance-backend-start

.PHONY: ci-acceptance-backend-start
ci-acceptance-backend-start: ## Start backend acceptance server in headless mode for CI
	$(MAKE) -C $(CURRENT_DIR)/../backend acceptance-backend-start

## Acceptance tests (Playwright)
.PHONY: install-acceptance
install-acceptance: ## Install the Playwright browsers used by the acceptance tests
	pnpm exec playwright install --with-deps chromium

.PHONY: acceptance-test
acceptance-test: ## Start the acceptance tests in interactive (UI) mode
	API_PATH="$(API_PATH)" pnpm exec playwright test --ui

.PHONY: ci-acceptance-test
ci-acceptance-test: ## Run the acceptance tests in headless mode for CI
	API_PATH="$(API_PATH)" PLAYWRIGHT_HTML_OPEN=never pnpm exec playwright test --reporter=list,html

.PHONY: build-image
build-image:  ## Build Docker Image
	@DOCKER_BUILDKIT=1 docker build .. -t $(IMAGE_NAME) -f Dockerfile --build-arg VOLTO_VERSION=$(VOLTO_VERSION)
