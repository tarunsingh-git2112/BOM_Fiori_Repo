sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";
        var MasterLocalMDL, Name;
        return Controller.extend("zpyhrap.controller.Master", {
            onInit: function () {
                //Local Model used in Master view
                MasterLocalMDL = new JSONModel([]);
                this.getView().setModel(MasterLocalMDL, "MasterLocalMDL");
                MasterLocalMDL.setSizeLimit("10000");

                this.getView().getModel("MasterLocalMDL").setProperty("/OwnHouseBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/RentReceiptBtnType", "Transparent");

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name!
                this.flag = false;
                if (sRouteName == "ownHouse") {
                    this._onOwnHouseHRAPress();
                } else if (sRouteName == "rentReceipt") {
                    this._onRentReceiptHRAPress();
                }

            },

            onPressPassword: function () {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (Name === "ownHouse") {
                    var PW = "Hra123own";

                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onOwnHouseHRAPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
                else if (Name === "rentReceipt") {
                    var PW = "Hra123rent";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onRentReceiptHRAPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
            },

            onPressCancelpassword: function () {
                this._ValidateDialog.close();
            },

            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zpyhrap.Fragment.Auth",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },

            _onOwnHouseHRAPress: function () {
                // Name = "ownHouse";
                // if(this.flag === false){
                //     this._validateUser();
                //     }
                //     if(this.flag){
                //   this.flag = false;
                this.getOwnerComponent().getRouter().navTo("ownHouse");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/OwnHouseBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/RentReceiptBtnType", "Transparent");
                // }
            },

            _onRentReceiptHRAPress: function () {
                // Name = "rentReceipt";
                // if(this.flag === false){
                //     this._validateUser();
                //     }
                //     if(this.flag){
                //   this.flag = false;
                this.getOwnerComponent().getRouter().navTo("rentReceipt");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/OwnHouseBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/RentReceiptBtnType", "Emphasized");
                //   }
            }
        });
    });
