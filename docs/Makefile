# Makefile for Sphinx documentation
.DEFAULT_GOAL   = help
SHELL           = bash

# You can set these variables from the command line.
SPHINXOPTS      ?=
PAPER           ?=

# Internal variables.
GREEN=`tput setaf 2`
RESET=`tput sgr0`
# The root virtual environment: `make docs-install` from the repository root.
BIN             = $(realpath ..)/.venv/bin
SPHINXBUILD     = "$(BIN)/sphinx-build"
DOCS_DIR        = ./docs/
BUILDDIR        = ./_build
PAPEROPT_a4     = -D latex_paper_size=a4
PAPEROPT_letter = -D latex_paper_size=letter
ALLSPHINXOPTS   = -d $(BUILDDIR)/doctrees $(PAPEROPT_$(PAPER)) $(SPHINXOPTS) $(DOCS_DIR)
VALEFILES       := $(shell find $(DOCS_DIR) -type f -name "*.md" -print)
VALEOPTS        ?=
PYTHONVERSION   = >=3.11,<3.14

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help:  # This help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'


# environment management
.PHONY: venv-check
venv-check:  ## Check the root virtual environment has the documentation toolchain
	@test -x "$(BIN)/sphinx-build" || { echo "The documentation toolchain is not installed: run make docs-install from the repository root."; exit 1; }

.PHONY: install
install:  ## Install the documentation toolchain in the root virtual environment
	$(MAKE) -C .. docs-install


.PHONY: init
init: clean install  ## Clean docs build directory, then install the toolchain in the root virtual environment

.PHONY: clean
clean:  ## Clean docs build directory
	# Not `cd $(DOCS_DIR) &&` first: BUILDDIR is relative to this Makefile, so
	# that removed docs/docs/_build, which never exists, and left the real
	# build in place -- including pages whose source has since been renamed.
	rm -rf $(BUILDDIR)/
# /environment management


# documentation builders
.PHONY: html
html: venv-check  ## Build html
	@"$(BIN)/sphinx-build" -b html $(ALLSPHINXOPTS) $(BUILDDIR)/html
	@echo
	@echo "Build finished. The HTML pages are in $(BUILDDIR)/html."

.PHONY: livehtml
livehtml: venv-check  ## Rebuild Sphinx documentation on changes, with live-reload in the browser
	@"$(BIN)/sphinx-autobuild" \
		--ignore "*.swp" \
		--port 8050 \
		-b html $(DOCS_DIR) "$(BUILDDIR)/html" $(SPHINXOPTS) $(O)

.PHONY: dirhtml
dirhtml: venv-check
	@"$(BIN)/sphinx-build" -b dirhtml $(ALLSPHINXOPTS) $(BUILDDIR)/dirhtml
	@echo
	@echo "Build finished. The HTML pages are in $(BUILDDIR)/dirhtml."

.PHONY: singlehtml
singlehtml: venv-check
	@"$(BIN)/sphinx-build" -b singlehtml $(ALLSPHINXOPTS) $(BUILDDIR)/singlehtml
	@echo
	@echo "Build finished. The HTML page is in $(BUILDDIR)/singlehtml."

.PHONY: text
text: venv-check
	@"$(BIN)/sphinx-build" -b text $(ALLSPHINXOPTS) $(BUILDDIR)/text
	@echo
	@echo "Build finished. The text files are in $(BUILDDIR)/text."

.PHONY: changes
changes: venv-check
	@"$(BIN)/sphinx-build" -b changes $(ALLSPHINXOPTS) $(BUILDDIR)/changes
	@echo
	@echo "The overview file is in $(BUILDDIR)/changes."

.PHONY: rtd-prepare
rtd-prepare:  ## Prepare environment on Read the Docs
	asdf plugin add uv
	asdf install uv latest
	asdf global uv latest

.PHONY: rtd-pr-preview  ## Build pull request previews on Read the Docs
rtd-pr-preview: rtd-prepare venv-check ## Build pull request preview on Read the Docs
	$(SPHINXBUILD) -b html $(ALLSPHINXOPTS) ${READTHEDOCS_OUTPUT}/html/

.PHONY: build
build: html  ## Build documentation in HTML format

# /documentation builders


# test
.PHONY: linkcheck
linkcheck: venv-check  ## Run linkcheck
	@"$(BIN)/sphinx-build" -b linkcheck $(ALLSPHINXOPTS) $(BUILDDIR)/linkcheck
	@echo
	@echo "Link check complete; look for any errors in the above output " \
		"or in $(BUILDDIR)/linkcheck/ ."

.PHONY: linkcheckbroken
linkcheckbroken: venv-check  ## Run linkcheck and show only broken links
	@"$(BIN)/sphinx-build" -b linkcheck $(ALLSPHINXOPTS) $(BUILDDIR)/linkcheck | GREP_COLORS='0;31' grep -wi "broken\|redirect" --color=always | GREP_COLORS='0;31' grep -vi "https://github.com/plone/volto/issues/" --color=always && if test $$? = 0; then exit 1; fi || test $$? = 1
	@echo
	@echo "Link check complete; look for any errors in the above output " \
		"or in $(BUILDDIR)/linkcheck/ ."

.PHONY: doctest
doctest: venv-check  ## Test snippets in the documentation
	@"$(BIN)/sphinx-build" -b doctest $(ALLSPHINXOPTS) $(BUILDDIR)/doctest
	@echo "Testing of doctests in the sources finished, look at the " \
	      "results in $(BUILDDIR)/doctest/output.txt."

.PHONY: vale
vale: venv-check  ## Run Vale style, grammar, and spell checks
	@"$(BIN)/vale" sync
	@"$(BIN)/vale" --no-wrap $(VALEOPTS) $(VALEFILES)
	@echo "Vale is finished; look for any errors in the above output."
	@echo

# screenshots
.PHONY: screenshots-install
screenshots-install:  ## Install the browser for screenshots, after make docs-install
	@"$(BIN)/playwright" install chromium

.PHONY: screenshots
screenshots:  ## Capture every screenshot of both frontends, then compose the side-by-side comparisons
	@# The side-by-side pictures are written by compose, so the check that every
	@# referenced picture exists runs after it, not before.
	@"$(BIN)/pytest" screenshots/ -q -k "not test_every_reference_has_a_screenshot"
	@"$(BIN)/python" -m screenshots.compose
	@"$(BIN)/pytest" screenshots/test_references.py -q
# /screenshots

.PHONY: favicon
favicon:  ## Rebuild docs/_static/favicon.ico from logo.svg (needs rsvg-convert)
	@python3 scripts/favicon.py

.PHONY: test
test: clean vale linkcheckbroken doctest  ## Clean docs build, then run vale, linkcheckbroken, and doctest

.PHONY: all
all: clean vale linkcheckbroken html  ## Clean docs build, then run linkcheckbroken, and build html
# /test
