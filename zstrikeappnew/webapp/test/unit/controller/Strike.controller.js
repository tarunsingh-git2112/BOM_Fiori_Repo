/*global QUnit*/

sap.ui.define([
	"zstrikeappnew/controller/Strike.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Strike Controller");

	QUnit.test("I should test the Strike controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
