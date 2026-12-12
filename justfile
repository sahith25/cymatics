# justfile for Chladni Cymatics Visualizer

default:
    @just --list

install:
    npm install

dev:
    npm run dev

build:
    npm run build

preview:
    npm run preview

clean:
    rm -rf dist node_modules
