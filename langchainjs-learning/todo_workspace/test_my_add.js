// test_my_add.js

import test from "node:test";
import assert from "node:assert/strict";

import { add } from "./my_add.js";

test("测试两个正整数相加", () => {
    assert.equal(add(2, 3), 5);
});

test("测试负数相加", () => {
    assert.equal(add(-2, -3), -5);
});

test("测试零相加", () => {
    assert.equal(add(0, 5), 5);
});

test("测试小数相加", () => {
    assert.equal(add(1.5, 2.5), 4);
});