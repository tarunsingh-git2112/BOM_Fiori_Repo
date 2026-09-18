sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";

        var MainLocalMDL;

        return Controller.extend("zappraisalappr.controller.Master", {
            onInit: function () {
                MainLocalMDL = new JSONModel([]);
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");
                MainLocalMDL.setSizeLimit("10000");
            },

            onPressAPAR: function () {
                this.getOwnerComponent().getRouter().navTo("APARList");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/APARList", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/RepList", "Transparent");
            },

            onPressRep: function () {
                this.getOwnerComponent().getRouter().navTo("RepList");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/APARList", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/RepList", "Emphasized");
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name;
                if (sRouteName === "APARList") {
                    this.onPressAPAR();
                }
                if (sRouteName === "RepList") {
                    this.onPressRep();
                }
            }

            
        });
    });
