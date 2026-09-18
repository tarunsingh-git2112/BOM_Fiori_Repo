sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageBox) {
        "use strict";

        var MainLocalMDL, masName;
        return Controller.extend("ztrmgtapp.controller.Main", {
            onInit: function () {

                MainLocalMDL = new JSONModel([]);
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");
                MainLocalMDL.setSizeLimit("10000");

                // sap.m.MessageBox.error("Under Maintenance");
                // return;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                // this.flag = false; //Password flag
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name
                if (sRouteName === "RequestView") {
                    this.onPressTour();
                } else if (sRouteName === "LfcLtc") {
                    this.onPressLFC();
                }
            },

            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "ztrmappr.Fragment.Auth",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },

            // //Password 
            onPressPassword: function (oEvent) {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (masName === "LFCLTC") {
                    var PW = "LFC@LTC";
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressLFC(oEvent);
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
                if (masName === "Travel") {
                    var PW = "Travel@123";
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressTour(oEvent);
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
            },

            //Password used
            onPressCancelpassword: function () {
                this._ValidateDialog.close();
            },

            onPressTour: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("Request");

                // masName = "Travel";
                // if (this.flag === false) { //Password used
                //     this._validateUser(); //Password used
                // }
                // if (this.flag) { //Password used
                //     this.flag = false; //Password used
                this.getOwnerComponent().getRouter().navTo("RequestView");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Travel", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/LFC", "Transparent");
                // }
            },

            onPressLFC: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("LfcLtc");

                // masName = "LFCLTC";
                // if (this.flag === false) { //Password used
                //     this._validateUser(); //Password used
                // }
                // if (this.flag) { //Password used
                //     this.flag = false; //Password used
                this.getOwnerComponent().getRouter().navTo("LfcLtc");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Travel", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LFC", "Emphasized");
                // }
            }

        });
    });
