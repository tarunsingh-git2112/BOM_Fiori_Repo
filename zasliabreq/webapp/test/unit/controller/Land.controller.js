/*global QUnit*/

sap.ui.define([
	"zasliabreq/controller/Land.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Land Controller");

	QUnit.test("I should test the Land controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
