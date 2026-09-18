sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("ztramreq.controller.View", {
            // onInit: function () {
            //     //intial two column layout
            //     // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
            //     if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
            //         this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
            //     } else if (sap.ui.Device.system.phone) {
            //         this.getView().getModel("oGlobalModel").setProperty("/Layout", "OneColumn"); //initial one column layout for mobile
            //     }
            // }

            onInit: function () {

                var oComponent = this.getOwnerComponent();

                if (!oComponent) {
                    console.error("Owner component not available");
                    return;
                }

                var oGlobalModel = oComponent.getModel("oGlobalModel");

                if (!oGlobalModel) {
                    console.error("oGlobalModel not found");
                    return;
                }

                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded");
                } else {
                    oGlobalModel.setProperty("/Layout", "OneColumn");
                    oGlobalModel.setProperty("/visible", false);
                }
            }
        });
    });
