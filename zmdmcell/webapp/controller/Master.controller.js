sap.ui.define([
    "sap/ui/core/mvc/Controller",
    
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        var that;
        return Controller.extend("zmdmcell.controller.Master", {
            onInit: function () {
                that = this;

            },

            onPressCIF: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("cifOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idCIF").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }

            },

            onPressRCIF: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("RifOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idRCIF").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            onPressEIF: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("eifOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idEIF").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            onPressFSA: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("fsaOverview");
                that.getView().getModel("oGlobalModel").setProperty("/app", "TwoColumnsMidExpanded");
                that.getView().byId("idFSA").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            onPressINQ: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("inqOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idINQ").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            onPressSSA: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("ssaOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idSSA").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            onPressASF: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("asfOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idASF").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            onPressRSF: function (oEvent) {
                that.getOwnerComponent().getRouter().navTo("rsfOverview");
                that.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                that.getView().byId("idRSF").setType("Emphasized"); //Emphasized based on id when pressed

                if (oEvent != undefined) {
                    that.fnsetButtonType(oEvent)
                }
            },

            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name
                that.flag = false;
                if (sRouteName === "CIF") {
                    //    that.onPressCIF();
                }
                else if (sRouteName === "RCIF") {
                    //   that.onPressRCIF();
                }
                else if (sRouteName === "EIF") {
                    //   that.onPressEIF();
                }
                else if (sRouteName === "FSA") {
                    //   that.onPressFSA();
                }
                else if (sRouteName === "INQ") {
                    //   that.onPressINQ();
                }
                else if (sRouteName === "SSA") {
                    //   that.onPressSSA();
                }
                else if (sRouteName === "ASF") {
                    //   that.onPressASF();
                }
                else if (sRouteName === "RSF") {
                    //   that.onPressRSF();
                }

            },

            fnsetButtonType: function (oEvent) {

                var btnId = oEvent.getSource().getId(), btnId1;

                btnId1 = btnId.split("-")[8];

                ["idCIF", "idRCIF", "idEIF", "idFSA", "idINQ", "idSSA", "idASF", "idRSF"].forEach(function (item) {
                    that.getView().byId(item).setType("Transparent");
                });

                that.getView().byId(oEvent.getSource().getId()).setType("Emphasized");
            }


        });
    });
