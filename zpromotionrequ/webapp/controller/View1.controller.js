sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("zpromotionrequu.controller.View1", {
            onInit: function () {
                var url = window.location.href.split('#')[0];

                var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");

                if (!oGlobalModel) {
                    console.error("oGlobalModel not found");
                    return;
                }

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded");
                    oGlobalModel.setProperty("/visible", true);
                } else if (sap.ui.Device.system.phone) {
                    oGlobalModel.setProperty("/Layout", "OneColumn");
                    oGlobalModel.setProperty("/visible", false);
                }

                if (
                    sap.ui.Device.system.desktop &&
                    (
                        url.includes("testbomhrms.bankofmaharashtra.in") ||
                        url.includes("bomstaffhrms.bankofmaharashtra.in")
                    )
                ) {
                    oGlobalModel.setProperty("/visible", false);
                }
            }
        });
    });
