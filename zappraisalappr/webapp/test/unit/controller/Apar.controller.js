/*global QUnit*/

sap.ui.define([
	"zappraisalappr/controller/Apar.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Apar Controller");

	QUnit.test("I should test the Apar controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
