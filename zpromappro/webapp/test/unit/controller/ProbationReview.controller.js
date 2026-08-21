/*global QUnit*/

sap.ui.define([
	"zpromappro/controller/ProbationReview.controller"
], function (Controller) {
	"use strict";

	QUnit.module("ProbationReview Controller");

	QUnit.test("I should test the ProbationReview controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
