/*global QUnit*/

sap.ui.define([
	"zpayrolapproval/controller/HRARentAppr.controller"
], function (Controller) {
	"use strict";

	QUnit.module("HRARentAppr Controller");

	QUnit.test("I should test the HRARentAppr controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
