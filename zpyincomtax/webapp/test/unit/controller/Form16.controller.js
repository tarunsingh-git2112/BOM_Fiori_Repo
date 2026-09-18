/*global QUnit*/

sap.ui.define([
	"zpyincomtax/controller/Form16.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Form16 Controller");

	QUnit.test("I should test the Form16 controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
