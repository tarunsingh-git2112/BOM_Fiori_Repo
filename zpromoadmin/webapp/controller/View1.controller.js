sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("zpromoadmin.controller.View1", {

        onInit: function () {

            var url = window.location.href.split("#")[0];

            var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");

            if (!oGlobalModel) {
                console.error("oGlobalModel not found");
                return;
            }

            // Initial layout for Desktop and Tablet
            if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded");
                oGlobalModel.setProperty("/visible", true);
            }

            // Hide button/control for specific URLs
            if (
                (sap.ui.Device.system.phone &&
                    url.includes("testbomhrms.bankofmaharashtra.bank.in")) ||
                (sap.ui.Device.system.phone &&
                    url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) ||
                (sap.ui.Device.system.desktop &&
                    url.includes("testbomhrms.bankofmaharashtra.bank.in")) ||
                (sap.ui.Device.system.desktop &&
                    url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))
            ) {
                oGlobalModel.setProperty("/visible", false);
            }

        }

    });
});