sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("zgipapprmar.controller.Main", {
            onInit: function () {
                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "OneColumn"); //initial one column layout for mobile
                }
            }
        });
    });
