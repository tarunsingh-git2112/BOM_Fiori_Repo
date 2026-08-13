/*global QUnit*/

sap.ui.define([
	"zbankqfa/controller/HomeBankQuarter.controller"
], function (Controller) {
	"use strict";

	QUnit.module("HomeBankQuarter Controller");

	QUnit.test("I should test the HomeBankQuarter controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
