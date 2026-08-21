sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/table/RowAction",
    "sap/ui/table/RowActionItem",
    "sap/ui/table/RowSettings",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, RowAction, RowActionItem, RowSettings, MessageBox) {
        "use strict";

        return Controller.extend("zpayrolapproval.controller.Mainapproval", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Mainapproval').attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function () {
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    return;
                }
                var filters = [];
                var OtherPfNo = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    // var Pfno = "25265";
                    // var Pfno = "32199";
                    // var Pfno = "24117";
                    // var Pfno = "17220";
                    // var Pfno = "17051";
                    // var Pfno = "25646";
                }
                // var Pfno = "32199";
                // var Pfno = "25265";
                // var Pfno = "24117";
                // var Pfno = "17220";
                // var Pfno = "25646";
                // var Pfno = "28332";
                // var Pfno = "17051";

                var OgolbelModel = new sap.ui.model.json.JSONModel();
                OgolbelModel.setData([
                    {
                        RequestId: "",
                        Pfno: ""
                    }
                ]);
                sap.ui.getCore().setModel(OgolbelModel, "OgolbelModel");
                var oApprlistModel = new sap.ui.model.json.JSONModel();
                oApprlistModel.setData([]);
                this.getView().setModel(oApprlistModel, "oApprlistModel");
                // this.getView().getModel("oApprlistModel").setData([]);
                this.getView().getModel("oApprlistModel").refresh();
                filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                this.getView().getModel().read("/ApprovalListSet", {
                    filters: filters,
                    success: function (oData, response) {
                        // debugger
                        this.getView().getModel("oApprlistModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });
            },
            onLiveSearchTable: function (oEvent) {
                var that = this;
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                orFilter.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("RequestorPfNo", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("AllowType", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("ClaimAmnt", sap.ui.model.FilterOperator.Contains, sValue));

                aFilter.push(new sap.ui.model.Filter(orFilter, false));

                if (sValue) {
                    this.getView().byId("idApprTable").getBinding("rows").filter(aFilter);
                } else {
                    var filters = [];
                    if (sap.ushell) {
                        var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                        var Pfno = fnGetuser.substring(2, 7);
                        // var Pfno = "24117";

                    }
                    else {
                        //  var Pfno = "24117";
                        // var Pfno = "25265";
                    }
                    // var Pfno = "24117";
                    // var Pfno = "17220";

                    this.getView().byId("idApprTable").getBinding("items").filter(filters.length === 0 ? filters : new sap.ui.model.Filter(filters, false));
                    this.getView().getModel("oApprlistModel").setData([]);
                    this.getView().getModel("oApprlistModel").refresh();
                    filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                    this.getView().getModel().read("/ApprovalListSet", {
                        filters: filters,
                        success: function (oData, response) {
                            that.getView().getModel("oApprlistModel").setData(oData.results);
                        }.bind(this),
                        error: function (error, response) {

                        }.bind(this)

                    });

                }
            },
            Pernrchange: function (oValue) {
                return Number(oValue).toString();
            },
            onAfterRendering: function () {
                var oApprlistModel = new sap.ui.model.json.JSONModel();
                oApprlistModel.setData([]);
                this.getView().setModel(oApprlistModel, "oApprlistModel");
                var filters = [];
                var OtherPfNo = "";
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var Pfno = fnGetuser.substring(2, 7);
                }
                else {
                    //  var Pfno = "24117";
                }
                //    var Pfno = "24117";
                // var Pfno = "17220";
                // var Pfno = "16893";
                // var Pfno = "25646";

                filters.push(new sap.ui.model.Filter("ApproverPfNo", sap.ui.model.FilterOperator.EQ, Pfno));
                this.getView().getModel().read("/ApprListheadSet(ApproverPfNo='" + Pfno + "')", {
                    success: function (oData, response) {
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.ApproverPfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.BranchTxt + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZzoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);

                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

                this.getView().getModel().read("/ApprovalListSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oApprlistModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {

                    }.bind(this)

                });

            },
            onPress: function (oEvent) {

                // var Obj = oEvent.getSource().getBindingContext("oApprlistModel").getObject();
                //    var oTable = this.getView().byId("idApprTable");
                //    var oSelectionIndex = oTable.getSelectedIndex();
                //    var oContext = oTable.getContextByIndex(oSelectionIndex);
                //var oObject = oContext.getObject();
                var Obj = oEvent.getSource().getBindingContext("oApprlistModel").getObject();
                var RequestId = Obj.RequestId;
                var PfNo = Obj.RequestorPfNo;
                //  var RequestId = "SalAdv2022022316213922188";
                //  var PfNo = "22188";
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // var mPfno = fnGetuser.substring(2, 7);
                //var mPfno = "23933"
                // var mPfno = "33343"

                if (Obj.AllowType === "Officiating Allowance") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("OfficiatingAppr", {
                        //  RequestId: RequestId,
                        //  PfNo: PfNo
                    });
                }
                if (Obj.AllowType.toUpperCase() === "SALARY ADVANCE ALLOWANCE") {
                    oRouter.navTo("SaladvAppr", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                if (Obj.AllowType === "Payroll Cycle Allowance") {
                    oRouter.navTo("PaycycleAppr", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                if (Obj.AllowType === "PF Loan") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("PFLoanAppr", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                if (Obj.AllowType === "PF Loan Closure") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("PFLoanClosureAppr", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                if (Obj.AllowType === "PL Encashment") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("PlEncashment");
                }
                if (Obj.AllowType === "Mid Academic Allowance") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("MidacAppr", {
                        //  RequestId: RequestId,
                        //  PfNo: PfNo
                    });
                }
                if (Obj.AllowType.toUpperCase() === "INCONVENIENCE ALLOWANCE") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("InconvAllowAppr", {
                    });
                }
                if (Obj.AllowType.toUpperCase() === "SOCIETY SUBSCRIPTION") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("SocisubAppr", {
                    });
                }
                if (Obj.AllowType.toUpperCase() === "SUBSISTENCE ALLOWANCE") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("SubsistencyAppr", {
                    });
                }
                if (Obj.AllowType.toUpperCase() === "TEMPORARY SALARY ALLOWANC") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("TemsalAppr", {

                    });
                }
                if (Obj.AllowType.toUpperCase() === "HRA OWN HOUSE") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("OwnhouseAppr", {

                    });
                }
                if (Obj.AllowType.includes('HRA -')) {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId)
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo)
                    oRouter.navTo("HRARentAppr", {

                    });
                }
                if (Obj.AllowType.toUpperCase() === "LOAN DEDUCTION") {

                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId);
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo);

                    oRouter.navTo("LoanDedAppr");
                }
                if (Obj.AllowType.toUpperCase() === "OVERTIME ALLOWANCE") {

                    oRouter.navTo("Overtime", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                if (Obj.AllowType.toUpperCase() === "INVESTMENT DECLARATION") {
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/RequestId", RequestId);
                    sap.ui.getCore().getModel("OgolbelModel").setProperty("/0/PfNo", PfNo);
                    oRouter.navTo("TaxDecl");
                }
            }
        });
    });
