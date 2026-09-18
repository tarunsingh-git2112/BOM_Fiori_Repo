sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel"
    ],
    function (BaseController, JSONModel) {
        "use strict";
        var MainLocalMDL;
        return BaseController.extend("zgipapprmar.controller.View1", {
            onInit: function () {
                MainLocalMDL = new JSONModel([]);
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");

                this.getView().getModel("MainLocalMDL").setProperty("/OptGIPType", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/ClaimBtnType", "Transparent");

                // this.onPressOptGIP();
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name
                if (sRouteName === "OptGIP") {
                    this.onPressOptGIP();
                }
                else if (sRouteName === "Claim") {
                    this.onPressClaim();
                }
            },

            onPressOptGIP: function () {
                this.getView().getModel("MainLocalMDL").setProperty("/OptGIPType", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/ClaimBtnType", "Transparent");
                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }
                this.getOwnerComponent().getRouter().navTo("OptGIP");

                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("OptGIP");
                // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
            },

            onPressClaim: function () {
                this.getView().getModel("MainLocalMDL").setProperty("/OptGIPBtnType", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/ClaimBtnType", "Emphasized");
                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }

                this.getOwnerComponent().getRouter().navTo("Claim");

                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("Claim");

                // this.getView().getModel("oGlobal Model").setProperty("/Layout", "TwoColumnsMidExpanded");
            }


        });
    }
);
