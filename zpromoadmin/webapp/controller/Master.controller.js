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
        return Controller.extend("zpromoadmin.controller.Master", {
            onInit: function () {
                //Local Model used in Master view
                MasterLocalMDL = new JSONModel([]);
                this.getView().setModel(MasterLocalMDL, "MasterLocalMDL");
                MasterLocalMDL.setSizeLimit("10000");

                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/probationBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType2", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);

            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name!
                this.flag = false;
                if (sRouteName == "salaryAdv") {
                    // this._onsalaryAdvPress();
                } else if (sRouteName == "payrollCycle") {
                    //    this._onpayrollCyclePress();
                } else if (sRouteName == "offPayroll") {
                    //    this._onoffPayrollPress();
                } else if (sRouteName == "exeLunch") {
                    // this._onexeLunchPress();
                } else if (sRouteName == "midAcad") {
                    // this._onmidAcadPress();
                } else if (sRouteName == "inconvAllow") {
                    // this._oninconvAllowPress();
                }
                else if (sRouteName == "tempSalary") {
                    // this._ontempSalary();
                } else if (sRouteName == "overTime") {
                    this._onOverTimePress();
                }

            },

            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zpromoadmin.Fragment.Auth",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },

            onPressPassword: function () {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (Name === "salaryAdv") {
                    var PW = "Salary123adv";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onsalaryAdvPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "payrollCycle") {
                    var PW = "Payroll123cycle";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onpayrollCyclePress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "offPayroll") {
                    var PW = "Off123payroll";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onoffPayrollPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "exeLunch") {
                    var PW = "Exe123lunch";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onexeLunchPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "midAcad") {
                    var PW = "Mid123acad";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._onmidAcadPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "inconvAllow") {
                    var PW = "Inconv123allow";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._oninconvAllowPress();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                } else if (Name === "tempSalary") {
                    var PW = "Temp123salary";
                    //this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._ontempSalary();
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

            _onsalaryAdvPress: function () {
                // Name = "salaryAdv";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("salaryAdv");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");
                //  }
            },

            _onAdmitCard: function () {
                debugger;
                this.getOwnerComponent().getRouter().navTo("admitCard");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/probationBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType2", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Emphasized");

                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                //  }               
            },


            _onpayrollCyclePress: function () {
                // Name = "payrollCycle";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("payrollCycle");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");

                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                // }
            },

            _onHandleProbation: function () {

                this.getOwnerComponent().getRouter().navTo("probationList");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/probationBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");

            },

            _onexeLunchPress: function () {


                this.getOwnerComponent().getRouter().navTo("exeLunch");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/probationBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType2", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");

                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                // }
            },

            _onmidAcadPress: function () {
                // Name = "midAcad";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("midAcad");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");
                // }
            },

            _onHandleGrievance: function () {
                // Name = "inconvAllow";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;
                this.getOwnerComponent().getRouter().navTo("inconvAllow");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/probationBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType2", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");

                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                //  }               
            },
            _ontempSalary: function () {
                Name = "tempSalary";
                if (this.flag === false) {
                    this._validateUser();
                }
                if (this.flag) {
                    this.flag = false;
                    this.getOwnerComponent().getRouter().navTo("tempSalary");
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                    this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Emphasized");
                    this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                    this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");
                }
            },

            _onHandleApplication: function (oEvent) {

                this.getOwnerComponent().getRouter().navTo("inconvAllow");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/probationBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType2", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");

                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);

                // get a handle on the global XAppNav service
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["ApplicationWindow-manage"])
                    .done(function (aResponses) {

                    })
                    .fail(function () {
                        new sap.m.MessageToast("Provide corresponding intent to navigate");
                    });
                // generate the Hash to display a employee Id
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "ApplicationWindow",
                        action: "manage"
                    }
                })) || "";
                //Generate a  URL for the second application
                var url = window.location.href.split('#')[0] + hash;
                //Navigate to second app
                sap.m.URLHelper.redirect(url, true);


            },

            _onOverTimePress: function () {
                this.getOwnerComponent().getRouter().navTo("overTime");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                this.getView().getModel("MasterLocalMDL").setProperty("/salaryAdvBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/payrollCycleBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/offPayrollBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/ExeLunchBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/midAcadBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/InconvAllowBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/tempSalaryBtnType", "Transparent");
                this.getView().getModel("MasterLocalMDL").setProperty("/overTimeBtnType", "Emphasized");
                this.getView().getModel("MasterLocalMDL").setProperty("/admitcard", "Transparent");
            }

        });
    });