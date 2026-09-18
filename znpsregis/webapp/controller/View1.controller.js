sap.ui.define([
        "sap/ui/core/mvc/Controller"
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("znpsregis.controller.View1", {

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