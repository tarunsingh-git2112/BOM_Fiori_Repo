/*global QUnit*/

sap.ui.define([
	"zleasreq/controller/DisplayLQ.controller"
], function (Controller) {
	"use strict";

	QUnit.module("DisplayLQ Controller");

	QUnit.test("I should test the DisplayLQ controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
