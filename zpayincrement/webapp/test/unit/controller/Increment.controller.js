/*global QUnit*/

sap.ui.define([
	"zpayincrement/controller/Increment.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Increment Controller");

	QUnit.test("I should test the Increment controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
