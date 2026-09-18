sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("ztrmgtapp.controller.View", {
            // onInit: function () {
            //     // intial two column layout
            //     // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
            //     var url = window.location.href.split('#')[0];
            //     if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
            //         this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
            //         this.getView().getModel("oGlobalModel").setProperty("/visible", true);
            //     }
            //     if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
            //         this.getView().getModel("oGlobalModel").setProperty("/visible", false);
            //     }
            // }
             onInit: function () {

                var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");

                if (!oGlobalModel) {
                    return;
                }

                var url = window.location.href.split('#')[0];

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded");
                } else {
                    oGlobalModel.setProperty("/Layout", "OneColumn");
                    oGlobalModel.setProperty("/visible", false);
                }
            }
        });
    });
