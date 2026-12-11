#!/usr/bin/env node
import { render } from "./card.js";

const color = Boolean(process.stdout.isTTY) && !("NO_COLOR" in process.env);
console.log(`\n${render({ color })}\n`);
