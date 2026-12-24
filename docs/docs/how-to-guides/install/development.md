---
myst:
  html_meta:
    "description": "Run collective.polls and its Volto and Aurora add-ons from the repository, with example content."
    "property=og:description": "Run collective.polls and its Volto and Aurora add-ons from the repository, with example content."
    "property=og:title": "Run the development environment"
    "keywords": "Plone, Volto, Aurora, polls, development, make"
---

(install-development)=

# Run the development environment

The repository holds the backend add-on, both frontend add-ons, and the apps that run them together, with example content that includes polls.
Use it to try the add-ons, or to work on them.

## Requirements

-   [uv](https://docs.astral.sh/uv/)
-   [nvm](https://6.docs.plone.org/install/create-project-cookieplone.html#nvm)
-   [Node.js](https://nodejs.org/en/download) 24, and [pnpm](https://pnpm.io/installation)
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)

## Install

1.  Clone the repository, and install the backend and both frontends.

    ```shell
    git clone https://github.com/collective/collective.polls.git
    cd collective.polls
    make install
    ```

    `make install` also creates a Plone site with the Volto example content.

## Run the Volto site

1.  Start the backend at http://localhost:8080/.

    ```shell
    make backend-start
    ```

2.  In a second shell session, start the Volto frontend at http://localhost:3000/.

    ```shell
    make volto-start
    ```

Log in with the user `admin` and the password `admin`.

## Run the Aurora site

The Aurora site has its own example content.
It replaces the Volto site in the same backend, so you run one site at a time.

1.  Create the Aurora site.
    `DELETE_EXISTING=1` replaces the existing site: without it, the command leaves a site that already exists as it is.

    ```shell
    FRONTEND=aurora DELETE_EXISTING=1 make backend-create-site
    ```

2.  Start the backend at http://localhost:8080/.

    ```shell
    make backend-start
    ```

3.  In a second shell session, start the Aurora frontend at http://localhost:3100/.

    ```shell
    make aurora-start
    ```

To return to the Volto site, run `DELETE_EXISTING=1 make backend-create-site` again, then start the Volto frontend.

## Next steps

-   {doc}`/tutorials/first-poll`: run a poll from start to finish in this site.
-   {doc}`frontend`: the Volto and Aurora add-ons side by side.
