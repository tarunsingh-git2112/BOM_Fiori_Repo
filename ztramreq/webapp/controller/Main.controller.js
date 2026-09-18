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
        return Controller.extend("ztramreq.controller.Main", {
            onInit: function () {

                MainLocalMDL = new JSONModel([]);
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");
                MainLocalMDL.setSizeLimit("1000");
                // this.getView().getModel("MainLocalMDL").setProperty("/BusyIndicator", true);
                // this.getView().getModel("MainLocalMDL").setProperty("/BusyIndicatorDelay", 0);
                // this._validateUser();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                this.flag = false; //Password flag
                var sRouteName = oParameters.name; // Our route name
                if (sRouteName === "Request") {
                    this.onPressRequest();
                }
                else if (sRouteName === "Advance") {
                    this.onPressAdvance();
                }
                else if (sRouteName === "Claim") {
                    this.onPressClaim();
                }
                else if (sRouteName === "LfcLtc") {
                    this.onPressLfcLtc();
                }
                else if (sRouteName === "LfcLtcClaim") {
                    this.onPressLfcLtcClaim();
                }
                else if (sRouteName === "LfcLtcEncash") {
                    this.onPressLfcLtcEncash();
                }

            },

            // _validateUser: function () {
            //     if (!this.PasswordDialog) {
            //         this.PasswordDialog = new sap.m.Dialog({
            //             title: 'Please Enter Password',
            //             contentWidth: "30%",
            //             content: [
            //                 new sap.m.Label({
            //                     text: "Password",
            //                     class:"sapUiSmallMarginBegin",
            //                     design:"Bold"
            //                 }),
            //                 new sap.m.Input({
            //                     id:"idpassword",
            //                     value:"",
            //                     placeholder:"Please Enter the Password",
            //                     type:"Password",
            //                     class:"sapUiSmallMarginBegin sapUiSmallMarginEnd"
            //                 })
            //             ],
            //             endButton: new sap.m.Button({
            //                 text: 'Ok',
            //                 press:  function () {
            //                     var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
            //                     var PW = "Tra123Man";
            //                     if (Enteredvalue === PW) {
            //                         this.PasswordDialog.close();
            //                         sap.ui.getCore().byId('idpassword').setValueState("None");
            //                         sap.ui.getCore().byId('idpassword').setValue("");
            //                         this.getView().getModel("MainLocalMDL").setProperty("/BusyIndicator", false);
            //                     } else {
            //                         sap.ui.getCore().byId('idpassword').setValue("");
            //                         sap.ui.getCore().byId('idpassword').setValueState("Error");
            //                     }
            //                 }.bind(this)
            //             })
            //         });
            //         //to get access to the global model
            //         this.getView().addDependent(this.PasswordDialog);
            //     }
            //     this.PasswordDialog.open();
            // },

            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "ztramreq.Fragment.Auth",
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
                        this.onPressLfcLtc(oEvent);
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
                if (masName === "LFCLTCClaim") {
                    var PW = "LFC@LTC";
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressLfcLtcClaim(oEvent);
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
                if (masName === "LFCLTCEncash") {
                    var PW = "LFC@LTC";
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressLfcLtcEncash(oEvent);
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


            onPressRequest: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("Request");

                this.getOwnerComponent().getRouter().navTo("Request");
                // sap.m.MessageBox.error("APPLICATION CLOSED FOR CURRENT FINANCIAL");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Request", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/Advance", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Claim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtc", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcClaim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcEncash", "Transparent");

            },

            onPressAdvance: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("Advance");
                this.getOwnerComponent().getRouter().navTo("Advance");
                // sap.m.MessageBox.error("APPLICATION CLOSED FOR CURRENT FINANCIAL");

                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Request", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Advance", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/Claim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtc", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcClaim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcEncash", "Transparent");
            },

            onPressClaim: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("Claim");
                this.getOwnerComponent().getRouter().navTo("Claim");
                // sap.m.MessageBox.error("APPLICATION CLOSED FOR CURRENT FINANCIAL");
                
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Request", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Advance", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Claim", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtc", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcClaim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcEncash", "Transparent");
            },

            onPressLfcLtc: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("LfcLtc");
                // masName="LFCLTC";
                // if (this.flag === false) { //Password used
                //   this._validateUser(); //Password used
                // }
                // if (this.flag) { //Password used
                this.flag = false; //Password used
                this.getOwnerComponent().getRouter().navTo("LfcLtc");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Request", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Advance", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Claim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtc", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcClaim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcEncash", "Transparent");
                // }
            },

            onPressLfcLtcClaim: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("LfcLtc");
                // masName="LFCLTCClaim";
                // if (this.flag === false) { //Password used
                //   this._validateUser(); //Password used
                // }
                // if (this.flag) { //Password used
                //     this.flag = false; //Password used
                this.getOwnerComponent().getRouter().navTo("LfcLtcClaim");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Request", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Advance", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Claim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtc", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcClaim", "Emphasized");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcEncash", "Transparent");
                // }
            },

            onPressLfcLtcEncash: function (oEvent) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.navTo("LfcLtc");

                // masName="LFCLTCEncash";
                // if (this.flag === false) { //Password used
                //   this._validateUser(); //Password used
                // }
                // if (this.flag) { //Password used
                // this.flag = false; //Password used
                this.getOwnerComponent().getRouter().navTo("LfcLtcEncash");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MainLocalMDL").setProperty("/Request", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Advance", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/Claim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtc", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcClaim", "Transparent");
                this.getView().getModel("MainLocalMDL").setProperty("/LfcLtcEncash", "Emphasized");
                // }
            },

        });
    });
