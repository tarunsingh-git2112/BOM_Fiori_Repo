sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("ztramreq.controller.BaseController", {
            branch: "N",
            zone: "N",

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "ztramreq.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                this._idOpenDialogSwitchUser.open();
            },

            //Event triggered on F4 of switch pernr input is selected
            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "ztramreq.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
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

            //Event triggered on Search is utilized in F4 help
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

            //Event triggered on Branch checkbox is selected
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

            //Event triggered on Zone checkbox is selected
            fnSelectCheckBoxzone: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
                if (oSelected === true) {
                    this.zone = "Y";
                } else {
                    this.zone = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            //Event triggered on "OK" button of f4 help dialog is pressed
            onConfirm: function (oEvent) {
                sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            //Event triggered on cancel/close of F4 Dialog is pressed
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },

            //Event triggered on Switch user Dialog OK button is triggered
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this._idOpenDialogSwitchUser.destroy();
                    this._idOpenDialogSwitchUser = null;
                } else {
                    this._idOpenDialogSwitchUser.close();
                }
            },

            //Tour Request - Create Request
            onPressRequestCreate: function () {
                var PF = this.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("RequestHeaderMDL").getProperty("/LoginPernr");
                this.getOwnerComponent().getRouter().navTo("CreateRequest", {
                    objectId: PF,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Create Request");
                this.getView().getModel("oGlobalModel").setProperty("/Editable", true);
                this.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", false);
            },

            //Tour Request - For view details
            onRequestViewDetails: function () {
                var PF = this.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("RequestHeaderMDL").getProperty("/LoginPernr");
                this.getOwnerComponent().getRouter().navTo("CreateRequest", {
                    objectId: PF,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Request Details");
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", true);
            },

            // Tour Advance - Create Request
            onPressAdvanceCreate: function () {
                // var PF="27751";
                var PF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/LoginPernr");
                this.getOwnerComponent().getRouter().navTo("AdvanceRequest", {
                    objectId: PF,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Create Request");
                this.getView().getModel("oGlobalModel").setProperty("/Editable", true);
                this.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", false);
            },

            // Tour Advance - For View Details
            onAdvanceViewDetails: function () {
                //  var PF="27751";
                var PF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/LoginPernr");
                this.getOwnerComponent().getRouter().navTo("AdvanceRequest", {
                    objectId: PF,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Request Details");
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", true);
            },

            // Tour Claim - Create Request
            onPressClaimCreate: function (oEvent) {
                var Status;
                var PF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/LoginPernr");
                Status = oEvent.oSource.oPropagatedProperties.oModels.AdvanceOverviewLocalMDL.getData().StatusText;
                this.getOwnerComponent().getRouter().navTo("RequestClaim", {
                    objectId: PF,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Create Request");
                this.getView().getModel("oGlobalModel").setProperty("/Editable", true);
                this.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", false);
                if (Status == "Sanctioned") {
                    this.getView().getModel("oGlobalModel").setProperty("/Title", "Request Details");
                    this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                    this.getView().getModel("oGlobalModel").setProperty("/InVisible", false);
                    this.getView().getModel("oGlobalModel").setProperty("/EditVisible", true);
                    this.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                }
            },

            // Tour Claim - For View Details
            onClaimViewDetails: function () {
                //  var PF="27751";
                var PF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("AdvanceHeaderMDL").getProperty("/LoginPernr");
                this.getOwnerComponent().getRouter().navTo("RequestClaim", {
                    objectId: PF,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Request Details");
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/EditVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", false);
            },

            //LFC Encashmnent
            onPressEncashCreate: function () {
                var PF = this.getView().getModel("LFCEncashHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("LFCEncashHeaderMDL").getProperty("/LoginPernr");
                var Reqid = this.getView().getModel("oGlobalModel").getProperty("/Reqid");
                this.getOwnerComponent().getRouter().navTo("LfcLtcEncashmentCreate", {
                    PFno: PF,
                    Reqid: Reqid,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Request Details");
                // this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/DownVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/UpVisible", true);
            },

            onLFCEncashViewDetails: function () {
                var PF = this.getView().getModel("LFCEncashHeaderMDL").getProperty("/Pernr");
                var LPF = this.getView().getModel("LFCEncashHeaderMDL").getProperty("/LoginPernr");
                var Reqid = this.getView().getModel("oGlobalModel").getProperty("/Reqid");
                this.getOwnerComponent().getRouter().navTo("LfcLtcEncashmentCreate", {
                    PFno: PF,
                    Reqid: Reqid,
                    lpf: LPF
                });
                this.getView().getModel("oGlobalModel").setProperty("/Title", "Create Request");
                this.getView().getModel("oGlobalModel").setProperty("/CancelVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/DownVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/UpVisible", false);
                // this.getView().getModel("oGlobalModel").setProperty("/EditVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", false);
            }

        });
    });