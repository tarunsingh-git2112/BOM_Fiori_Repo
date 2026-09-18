/*global QUnit*/

sap.ui.define([
	"zfurnireimappr/controller/overView.controller"
], function (Controller) {
	"use strict";

	QUnit.module("overView Controller");

	QUnit.test("I should test the overView controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
