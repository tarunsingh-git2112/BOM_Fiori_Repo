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
        return Controller.extend("zloansub.controller.Master", {
            onInit: function () {
                //Local Model used in Master view
                MasterLocalMDL = new JSONModel([]);
                this.getView().setModel(MasterLocalMDL, "MasterLocalMDL");
                MasterLocalMDL.setSizeLimit("10000");
                
                this.getView().getModel("MasterLocalMDL").setProperty("/vpfBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/societyBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/unionBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/loanBtnType", "Transparent");

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
            },

            // To show current selected view (when page is refreshed)
            routeMatched: function  (oEvent)    {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name!
                this.flag = false;
                if (sRouteName == "vpf") {
                   this._onvpfPress();
                } else if (sRouteName == "society") {
                   this._onsocietyPress();
                } else if (sRouteName == "union") {
                   this._onunionPress();
                } else if (sRouteName == "loan") {
                   this._onloanPress();
                }

            },

            _validateUser : function(){
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zloansub.Fragment.Auth",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },

            onPressPassword:function() {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();   
                if(Name === "vpf"){
                    var PW = "Vpf0123"; 
                    //    this.flag = true;
                    if(Enteredvalue === PW){
                        this.flag = true;
                        this._onvpfPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None"); 
                        sap.ui.getCore().byId('idpassword').setValue("");
                    }else{
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "society") {
                    var PW = "Society0123"; 
                    //    this.flag = true;
                    if(Enteredvalue === PW){
                        this.flag = true;
                        this._onsocietyPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None"); 
                        sap.ui.getCore().byId('idpassword').setValue("");
                    }else{
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "union") {
                    var PW = "Union0123"; 
                    //    this.flag = true;
                    if(Enteredvalue === PW){
                        this.flag = true;
                        this._onunionPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None"); 
                        sap.ui.getCore().byId('idpassword').setValue("");
                    }else{
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "loan") {
                    var PW = "Loan0123"; 
                    //    this.flag = true;
                    if(Enteredvalue === PW){
                        this.flag = true;
                        this._onloanPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None"); 
                        sap.ui.getCore().byId('idpassword').setValue("");
                    }else{
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }

            },

            onPressCancelpassword:function(){
                this._ValidateDialog.close();
            },

            _onvpfPress: function () {
                // Name = "vpf";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("vpf");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/vpfBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/societyBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/unionBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/loanBtnType", "Transparent");
                // }
            },

            _onsocietyPress: function () {
                // Name = "society";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("society");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/vpfBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/societyBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/unionBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/loanBtnType", "Transparent");
                // }
            },

            _onunionPress: function () {
                // Name = "union";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("union");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/vpfBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/societyBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/unionBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/loanBtnType", "Transparent");
                // }
            },

            _onloanPress: function () {
                // Name = "loan";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("loan");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/vpfBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/societyBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/unionBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/loanBtnType", "Emphasized");
                // }
            }

        });
    });
