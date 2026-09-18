/*global QUnit*/

sap.ui.define([
	"zadminauthapar/controller/AuthorityMapping.controller"
], function (Controller) {
	"use strict";

	QUnit.module("AuthorityMapping Controller");

	QUnit.test("I should test the AuthorityMapping controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
