/*global QUnit*/

sap.ui.define([
	"zperappraisalreq/controller/Navigate.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Navigate Controller");

	QUnit.test("I should test the Navigate controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
