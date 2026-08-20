/*global QUnit*/

sap.ui.define([
	"zloansub/controller/Loan.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Loan Controller");

	QUnit.test("I should test the Loan controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
