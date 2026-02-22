#!/bin/bash

git checkout .
git pull
npm install
npm run build:obfuscated
sudo rm -rf /var/www/admin/*
sudo cp -r build/* /var/www/admin/
