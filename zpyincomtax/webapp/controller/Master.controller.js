var MasterView;
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";
        var MainLocalMDL, Name, that;

        return Controller.extend("zpyincomtax.controller.Master", {
            onInit: function () {
                //  
                MasterView = this;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.attachRouteMatched(this.routeMatched, this);
                this._oMultiInput = sap.ui.getCore().byId('idPFNo');
                this.branch = "N";
                this.zone = "Y";
            },
            onPressForm16: function () {
                this.getOwnerComponent().getRouter().navTo("Form16");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");

            },
            onPressForm10E: function () {
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
                } else if (sap.ui.Device.system.phone) {
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "MidColumnFullScreen"); //initial one column layout for mobile
                }
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation"); // get a handle on the global X-AppNav service

                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "Dashboard",
                        action: "form10e"
                    },
                })) || ""; // generate the Hash to display a Action
                oCrossAppNavigator.toExternal({
                    target: {
                        shellHash: hash
                    }
                });

            },

            onPressTaxD: function (oEvent) {
                // temporary changes 17th may 2022 "PD""
                // Name = "TaxDecl";
                // if (this.flag === false) {
                //     this._validateUser();
                // }
                // if (this.flag) {
                //     this.flag = false;
                //temporary changes 17th may 2022 "PD"
                this.getOwnerComponent().getRouter().navTo("TaxDecl");

                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");

                if (oEvent != undefined) {
                    this.fnsetButtonType(oEvent)
                    // }
                }
            },

            onPressRegime: function (oEvent) {
                // Name = "Regime";
                // if (this.flag === false) {
                //     this._validateUser();
                // }
                // if (this.flag) {
                //     this.flag = false;
                this.getOwnerComponent().getRouter().navTo("Regime");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");

                if (oEvent != undefined) {
                    this.fnsetButtonType(oEvent)
                }
                // }
            },

            onPressTaxP: function (oEvent) {
                // Name = "TaxProjection";
                // if(this.flag === false){
                // this._validateUser();
                // }
                // if(this.flag){
                //  this.flag = false;

                this.getOwnerComponent().getRouter().navTo("TaxProjection");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                if (oEvent != undefined) {
                    this.fnsetButtonType(oEvent)
                }
                // }
            },

            onPressPerk: function (oEvent) {

                this.getOwnerComponent().getRouter().navTo("Perks");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                if (oEvent != undefined) {
                    this.fnsetButtonType(oEvent)
                }

            },

            // To show current selected view (when page is refreshed)
            routeMatched: function (oEvent) {
                var oParameters = oEvent.getParameters();
                var sRouteName = oParameters.name; // Our route name
                this.flag = false;
                if (sRouteName === "TaxDecl") {
                    //    this.onPressTaxD();
                }
                else if (sRouteName === "Regime") {
                    //   this.onPressRegime();
                }
                else if (sRouteName === "TaxProjection") {
                    // this.onPressRegime();
                }
            },


            _validateUser: function () {
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zpyincomtax.Fragments.ValidateUser",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },
            onPressCancelpassword: function () {
                this._ValidateDialog.close();
            },

            onPressPassword: function () {
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (Name === "TaxDecl") {
                    var PW = "Tax123";
                    //    this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressTaxD();
                        this._ValidateDialog.close();

                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                    this._ValidateDialog.destroy();
                    this._ValidateDialog = null;

                } else if (Name === "Regime") {
                    var PW = "Reg123";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressRegime();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                    this._ValidateDialog.destroy();
                    this._ValidateDialog = null;
                } else if (Name === "TaxProjection") {
                    var PW = "TaxP123";
                    // this.flag = true;
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this.onPressTaxP();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                    this._ValidateDialog.destroy();
                    this._ValidateDialog = null;
                }

            },
            fnsetButtonType: function (oEvent) {
                var btnId = oEvent.getSource().getId();
                var that = this;
                var btnId1, btnId2, btnId3;
                btnId1 = btnId.length;
                btnId2 = btnId1 - 7;

                ["btnTaxP", "btnPerk", "btnTaxD", "btnfm16", "btnTaxC", "btnOldN"].forEach(function (item) {
                    that.getView().byId(btnId.substring(0, btnId2) + item).setType("Transparent");
                });
                that.getView().byId(oEvent.getSource().getId()).setType("Emphasized");
            },

            //switch user

            onPressSwitchUser: function (oEvent, oSource, oModel) {
                this.oModel = oModel;
                that = oSource;
                if (!this.oSwitchUserDialog) {
                    this.oSwitchUserDialog = sap.ui.xmlfragment(
                        "zpyincomtax.Fragments.SwitchUserDialog", this);
                    this.getView().addDependent(this.oSwitchUserDialog);
                }
                this.oSwitchUserDialog.open();
            },
            onSwitchUserOk: function (oEvent) {
                var otherUser = sap.ui.getCore().byId('idPFNo').getValue();
                if (otherUser) {
                    this.oSwitchUserDialog.close();
                    sap.ui.getCore().byId('idPFNo').setValue("");
                    this.oSwitchUserDialog.destroy();
                    this.oSwitchUserDialog = null;
                    // var oUser = that.getView().getModel(this.oModel).getProperty("/Pernr");

                    switch (this.oModel) {
                        case "TaxHeader":
                            that.oDataFetch(otherUser);
                            break;
                        case "oTaxProjMDL":
                            that.getEmployeeDetails(otherUser);
                            break;
                        case "oForm16MDL":
                            that.getEmployeeDetails(otherUser);
                            break;
                        case "RegimeModel":
                            that.oDatafetchRegime(otherUser);
                            break;
                    }
                } else {
                    this.oSwitchUserDialog.close();
                }
            },

            onSwitchUserCancel: function () {
                this.oSwitchUserDialog.destroy();
                this.oSwitchUserDialog = null;
            },

            onSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                this.CompanyCode = sValue;
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            handleValueHelpSelected: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                this.EmpInput.setValue(oSelectedItem.getBindingContext().getObject().PERNR);
            },


            onConfirm: function (oEvent) {
                sap.ui.getCore().byId('idPFNo').setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "Y";
            },
            onValueHelpWithSuggestionsRequested: function (oEvent) {

                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zpyincomtax.Fragments.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView("TaxDecl").addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = sap.ui.getCore().byId('idPFNo').getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },
            fnSelectCheckBox: function () {

                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
                if (oSelected === true) {
                    this.branch = "Y";
                } else {
                    this.branch = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },
            // fnSelectCheckBoxzone: function () {
            //     var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
            //     if (oSelected === true) {
            //         this.zone = "Y";
            //     } else {
            //         this.zone = "N"
            //     }

            //     var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
            //     this._oValueHelpDialog.setModel(this.oValueHelpModel);
            //     sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
            //         path: '/ZCDS_C_HR_PERNR_F4' + uri,
            //         template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
            //         templateShareable: false,

            //     });
            // },


        });
    });

