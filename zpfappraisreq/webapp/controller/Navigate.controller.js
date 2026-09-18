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

        return Controller.extend("zpfappraisreq.controller.Navigate", {
            onInit: function () {
                MainLocalMDL = new JSONModel([]);
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");
                MainLocalMDL.setSizeLimit("10000");

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
            },

            onPressAppraisal: function () {
                this.getOwnerComponent().getRouter().navTo("Appraisal");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Appraisal", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/AppraisalForAwardStaff", "Transparent");
            },

            onPressAppraisalForAwardStaff: function () {
                this.getOwnerComponent().getRouter().navTo("AppraisalForAwardStaff");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Appraisal", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/AppraisalForAwardStaff", "Emphasized");
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name;
                if (sRouteName === "Appraisal") {
                    this.onPressAppraisal();
                }
                if (sRouteName === "AppraisalForAwardStaff") {
                    this.onPressAppraisalForAwardStaff();
                }
            }
        });
    });
