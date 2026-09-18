/*global QUnit*/

sap.ui.define([
	"zbankfappr/controller/AdminApproveBankQuarter.controller"
], function (Controller) {
	"use strict";

	QUnit.module("AdminApproveBankQuarter Controller");

	QUnit.test("I should test the AdminApproveBankQuarter controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
