sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztramreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, Uploader) {
        "use strict";

        var that,
            edit,
            NotificationMDL,
            sPernr,
            sReqId,
            sLoginPernr,
            sOthersPernr,
            LocationFrom,
            LocationFrom1,
            LocationTo,
            LocationTo1,
            AdvanceHeaderMDL,
            LocationMDL,
            BankMDL,
            TourTypeMDL,
            ExpenseTypeMDL,
            ExpenseMDL,
            AdvanceDetailsMDL,
            RequestIDMDL,
            oServiceModel,
            oModel,
            excelContent,
            oModelData,
            tourtype,
            Refreqid,
            SubTourTypeMDL,
            SubType,
            AreaMDL,
            DeputationDetailsMDL,
            sValidateKeyFields,
            CBSSummaryMDL,
            reqid;

        return BaseController.extend("ztramreq.controller.RequestClaim", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    visible: "{oGlobalModel>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Update",
                                    type: "Default",
                                    visible: "{oGlobalModel>/UpdateVisible}",
                                    press: this.onPressUpdate.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{oGlobalModel>/CancelVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('RequestClaim').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("Claim");
            },
            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },


            _onObjectMatched: function (oEvent) {
                that = this;

                ["idCombTourTyp", "idSubTourType", "idRefreqid", "idExpensetype", "idExpArea", "idbank"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                //that.fnReset();
                AdvanceHeaderMDL = new JSONModel([]);
                this.getView().setModel(AdvanceHeaderMDL, "AdvanceHeaderMDL");

                LocationMDL = new JSONModel([]);
                this.getView().setModel(LocationMDL, "LocationMDL");

                AreaMDL = new JSONModel([]);
                this.getView().setModel(AreaMDL, "AreaMDL");

                BankMDL = new JSONModel([]);
                this.getView().setModel(BankMDL, "BankMDL");

                BankMDL = new JSONModel([]);
                this.getView().setModel(BankMDL, "BankMDL");
                BankMDL.setData([{
                    "Key": "Bank",
                    "Value": "Bank"
                }, {
                    "Key": "Self",
                    "Value": "Self"
                }])

                TourTypeMDL = new JSONModel([]);
                this.getView().setModel(TourTypeMDL, "TourTypeMDL");

                SubTourTypeMDL = new JSONModel([]);
                this.getView().setModel(SubTourTypeMDL, "SubTourTypeMDL");

                DeputationDetailsMDL = new JSONModel([]);
                this.getView().setModel(DeputationDetailsMDL, "DeputationDetailsMDL");

                ExpenseTypeMDL = new JSONModel([]);
                this.getView().setModel(ExpenseTypeMDL, "ExpenseTypeMDL");

                NotificationMDL = new JSONModel([]);
                this.getView().setModel(NotificationMDL, "NotificationMDL");

                ExpenseMDL = new JSONModel([]);
                ExpenseMDL.setData([{
                    "Sptxt": "",
                    "StartDate": "",
                    "EndDate": "",
                    "StartTime": "",
                    "EndTime": "",
                    "FromLocation": "",
                    "ToLocation": "",
                    // "OthersFromLoc": "",
                    // "OthersToLoc": "",
                    "ApproxDistance": "",
                    "Zarea": "",
                    "EligibilityAmt": "",
                    "EstAdvanceAmt": "",
                    "SanctionedAmt": "",
                    "SelfBankBooking": "",
                    "ReqComments": "",
                    "Status": "",
                    "Attachment": [],

                }])
                this.getView().setModel(ExpenseMDL, "ExpenseMDL");

                RequestIDMDL = new JSONModel([]);
                this.getView().setModel(RequestIDMDL, "RequestIDMDL");

                AdvanceDetailsMDL = new JSONModel({
                    Attachments: {
                        results: []
                    }
                });
                this.getView().setModel(AdvanceDetailsMDL, "AdvanceDetailsMDL");

                CBSSummaryMDL = new JSONModel([]);
                this.getView().setModel(CBSSummaryMDL, "CBSSummaryMDL");

                var obj = {
                    "Attachment": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                sPernr = oEvent.getParameter('arguments').objectId;
                sLoginPernr = oEvent.getParameter('arguments').lpf;
                // sPernr = "34235";
                sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                    success: (that._fGetAdvanceHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");

                var oTable = this.getView().byId("idAdvanceExpenseTable");
                var rowSet = oTable.getItems();
                rowSet[0].setSelected(true);

                this.getView().byId("idSubTourTypeText").setVisible(false);
                this.getView().byId("idSubTourType").setVisible(false);

                //rowSet[oTable.length-1].setSelected(true);
                //Set MinDate for StartDate to 6 months from today
                var subMonths = -6;
                var minStartDate = new Date();
                var d = minStartDate.getDate();
                minStartDate.setMonth(minStartDate.getMonth() + subMonths);
                if (minStartDate.getDate() != d) {
                    minStartDate.setDate(0);
                }

                this.getView().getModel("oGlobalModel").setProperty("/minStartDate", minStartDate);
                that.getView().getModel("oGlobalModel").setProperty("/OkEnable", false);
                this.getView().byId("idExitFull").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", false);
                this.getView().byId("idSummaryTable").setVisible(false);

                reqid = this.getView().getModel("oGlobalModel").getProperty("/Reqid");
                edit = this.getView().getModel("oGlobalModel").getProperty("/Editable");
                if (reqid !== "" && edit === false) {
                    var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/TourClaimSet(Reqid='" + reqid + "',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "TourExpense/Attachment,Attachments"
                        },
                        success: (that._fGetAdvanceDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, reqid));
                    oBackEndModel.read("/CBSLogs()", {
                        filters: aFilters,
                        success: (that._fGetCBSSummaryDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fGetAdvanceHeaderSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("AdvanceHeaderMDL").setProperty("/Pernr", HeaderPF);

                that._getTourType();
                that._getLocation();
                that._getArea();

            },

            _fGetAdvanceDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceDetailsMDL").setData(oData);
                that.getView().getModel("ExpenseMDL").setData(oData.TourExpense.results);

                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", oData.DepReqid);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", oData.DepStartDate);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", oData.DepEndDate);

                if (oData.Kzrea == "A" || oData.Kzrea == "E") {
                    that.getView().byId("idSubTourTypeText").setVisible(true);
                    that.getView().byId("idSubTourType").setVisible(true);
                    // that._getSubTourType();
                }
                else {
                    that.getView().byId("idSubTourTypeText").setVisible(false);
                    that.getView().byId("idSubTourType").setVisible(false);
                }

                if (oData.Kzrea == "D") {
                    that.getView().byId("idDep").setVisible(true);
                    that.getView().byId("idDepID").setVisible(true);
                    that.getView().byId("idDepStDt").setVisible(true);
                    that.getView().byId("idDepDateFrom").setVisible(true);
                    // that.getView().byId("idDepTimeFrom").setVisible(true);
                    that.getView().byId("idDepEndDt").setVisible(true);
                    that.getView().byId("idDepDateTo").setVisible(true);
                    // that.getView().byId("idDepTimeTo").setVisible(true);
                }
                else {
                    that.getView().byId("idDep").setVisible(false);
                    that.getView().byId("idDepID").setVisible(false);
                    that.getView().byId("idDepStDt").setVisible(false);
                    that.getView().byId("idDepDateFrom").setVisible(false);
                    // that.getView().byId("idDepTimeFrom").setVisible(false);
                    that.getView().byId("idDepEndDt").setVisible(false);
                    that.getView().byId("idDepDateTo").setVisible(false);
                    // that.getView().byId("idDepTimeTo").setVisible(false);
                }

                //that.getView().getModel("ProjectData").setData(oData.TourExpense.results[i].Attachment);
                // that.getView().getModel("ProjectData").updateBindings();

                var reqid = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Reqid");

                var editcount = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Edited");
                var InVisible = that.getView().getModel("oGlobalModel").getProperty("/InVisible");
                if (reqid !== "" && editcount === false) {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", false);
                }
                else {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                }
                if (oData.StatusText == "Sanctioned" && InVisible == false) {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Editable", true);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                    that.getView().byId("idDPReqDtTmFrom").setEnabled(false);
                    that.getView().byId("idTime").setEnabled(false);
                    that.getView().byId("idDPReqDtTmTo").setEnabled(false);
                    that.getView().byId("idTimeEnd").setEnabled(false);
                    that.getView().byId("idDepDateFrom").setEnabled(false);
                    that.getView().byId("idDepDateTo").setEnabled(false);
                    that.getView().byId("idCombLoctaionFrom").setEnabled(false);
                    that.getView().byId("idCombLoctaionTo").setEnabled(false);
                    that.getView().byId("idInpAppDis").setEnabled(false);
                    that.getView().byId("idDPOfficeRD").setEnabled(false);
                    that.getView().byId("idPurofJo").setEnabled(false);
                    that.getView().byId("idCombTourTyp").setEnabled(false);
                    that.getView().byId("idSubTourType").setEnabled(false);
                    that.getView().byId("idRefreqid").setEnabled(false);
                }
                if (oData.StatusText == "Sanctioned" && InVisible == true) {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                }

                that.getView().getModel("oGlobalModel").setProperty("/minExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                that.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

                // this.onChangeStartDate();
                // this.onChangeEndDate();
                // that.onChangeExpenseStartDate();
                // that.onChangeExpenseEndDate();

            },

            _fGetCBSSummaryDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CBSSummaryMDL").setData(oData.results);
                if (oData.results.length > 0) {
                    that.getView().byId("idSummaryTable").setVisible(true);
                }
            },

            _getTourType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "TOUR"));

                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetTourTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetTourTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("TourTypeMDL").setData(oData.results);
            },

            _getLocation: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Location"));

                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetLocationSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLocationSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LocationMDL").setData(oData.results);
            },

            _getArea: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Area"));
                aFilters.push(new sap.ui.model.Filter("Value", sap.ui.model.FilterOperator.EQ, sPernr));

                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetAreaSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetAreaSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AreaMDL").setData(oData.results);
            },


            onChnageTourType: function () {
                tourtype = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                if (tourtype == "A" || tourtype == "E") {
                    this.getView().byId("idSubTourTypeText").setVisible(true);
                    this.getView().byId("idSubTourType").setVisible(true);
                    that._getSubTourType();
                }
                else {
                    this.getView().byId("idSubTourTypeText").setVisible(false);
                    this.getView().byId("idSubTourType").setVisible(false);
                }

                if (tourtype == "J") {
                    this.getView().byId("idLblTransJD").setVisible(true);
                    this.getView().byId("idDPTransJD").setVisible(true);
                    this.getView().byId("idLblTransJL").setVisible(true);
                    this.getView().byId("idCombTransJL").setVisible(true);
                    this.getView().byId("idLblTransQ").setVisible(true);
                    this.getView().byId("idDPTransQ").setVisible(true);
                    this.getView().byId("idLblTransQL").setVisible(true);
                    this.getView().byId("idCombTransQL").setVisible(true);
                    this.getView().byId("idLblRelLeave").setVisible(true);
                    this.getView().byId("idInpRelLeave").setVisible(true);
                    this.getView().byId("idLblTransOH").setVisible(true);
                    this.getView().byId("idInpTransOH").setVisible(true);
                }
                else {
                    this.getView().byId("idLblTransJD").setVisible(false);
                    this.getView().byId("idDPTransJD").setVisible(false);
                    this.getView().byId("idLblTransJL").setVisible(false);
                    this.getView().byId("idCombTransJL").setVisible(false);
                    this.getView().byId("idLblTransQ").setVisible(false);
                    this.getView().byId("idDPTransQ").setVisible(false);
                    this.getView().byId("idLblTransQL").setVisible(false);
                    this.getView().byId("idCombTransQL").setVisible(false);
                    this.getView().byId("idLblRelLeave").setVisible(false);
                    this.getView().byId("idInpRelLeave").setVisible(false);
                    this.getView().byId("idLblTransOH").setVisible(false);
                    this.getView().byId("idInpTransOH").setVisible(false);
                }

                if (tourtype == "D") {
                    that.getView().byId("idDep").setVisible(true);
                    that.getView().byId("idDepID").setVisible(true);
                    that.getView().byId("idDepStDt").setVisible(true);
                    that.getView().byId("idDepDateFrom").setVisible(true);
                    // that.getView().byId("idDepTimeFrom").setVisible(true);
                    that.getView().byId("idDepEndDt").setVisible(true);
                    that.getView().byId("idDepDateTo").setVisible(true);
                    // that.getView().byId("idDepTimeTo").setVisible(true);
                }
                else {
                    that.getView().byId("idDep").setVisible(false);
                    that.getView().byId("idDepID").setVisible(false);
                    that.getView().byId("idDepStDt").setVisible(false);
                    that.getView().byId("idDepDateFrom").setVisible(false);
                    // that.getView().byId("idDepTimeFrom").setVisible(false);
                    that.getView().byId("idDepEndDt").setVisible(false);
                    that.getView().byId("idDepDateTo").setVisible(false);
                    // that.getView().byId("idDepTimeTo").setVisible(false);
                }

                // var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                // table.Sptxt = "";
                // table.StartDate = "";
                // table.StartTime = "";
                // table.EndTime = "";
                // table.FromLocation = "";
                // table.ToLocation = "";
                // table.OthersFromLoc = "",
                //     table.OthersToLoc = "",
                //     table.ApproxDistance = "";
                // table.EstAdvanceAmt = "";
                // table.ReqComments = "";
                // table.Attachment = "";

                that.onPressRefresh();

                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        table[i].Spkzl = "";
                        table[i].Sptxt = "";
                        table[i].StartDate = "";
                        table[i].EndDate = "";
                        table[i].StartTime = "";
                        table[i].EndTime = "";
                        table[i].FromLocation = "";
                        table[i].ToLocation = "";
                        table[i].ApproxDistance = "";
                        table[i].Zarea = "",
                            table[i].EligibilityAmt = "";
                        table[i].EstAdvanceAmt = "";
                        table[i].SanctionedAmt = "";
                        table[i].SelfBankBooking = "";
                        table[i].ReqComments = "";
                        table[i].Status = "";
                        table[i].Attachment = [];
                    }
                    ExpenseMDL.refresh();
                }

                that._getRequestID();
                that._getExpenseType();
            },

            _getSubTourType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "SubType"));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetSubTourTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetSubTourTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SubTourTypeMDL").setData(oData.results);
            },

            _getRequestID: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "RequestID"));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetRequestIDSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetRequestIDSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RequestIDMDL").setSizeLimit(oData.results.length);
                that.getView().getModel("RequestIDMDL").setData(oData.results);
            },

            onChangeReqID: function (oEvent) {
                Refreqid = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid");
                var service = oEvent.getSource().getSelectedKey().split("/")[5];

                if (service == "ZTV_GW_TRAVEL_SRV") {
                    var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/TourRequestSet(Reqid='" + Refreqid + "',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "Attachment"
                        },
                        //filters: aFilters,
                        success: (that._fGetDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
                else {
                    var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                    sap.ui.core.BusyIndicator.show();

                    // var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                    // var aFilters = [];
                    // aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "RequestID"));
                    // aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                    // aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                    oBackEndModel.read("/TourAdvanceSet(Reqid='" + Refreqid + "',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "TourExpenses/Attachments,Attachments"
                        },
                        //filters: aFilters,
                        success: (that._fGetDetailsSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fGetDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceDetailsMDL").setData(oData);
                that.getView().getModel("AdvanceDetailsMDL").setProperty("/TourReqReqid", Refreqid);


                that.getView().getModel("oGlobalModel").setProperty("/minExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                that.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                // this.onChangeStartDate();
                // this.onChangeEndDate();
                // that.onChangeExpenseStartDate();
                // that.onChangeExpenseEndDate();
                // that.getView().getModel("ExpenseMDL").setData(oData.TourExpenses.results);

                // that.getView().getModel("ProjectData").setData(oData.TourExpenses.results.Attachments.results);
                // that.getView().getModel("ProjectData").updateBindings();
            },

            _getExpenseType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Expense"));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetExpenseTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetExpenseTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ExpenseTypeMDL").setData(oData.results);
            },

            onChangeExpenseType: function (oEvent) {
                that.exTable = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                // var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                var Spkzl = that.exTable.Spkzl;
                // that.exTable.SanctionedAmt = "0";
                // var aFilters = [];
                that.exTable.Zarea = "";

                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                if (Spkzl == "BOHE" || Spkzl == "BOAT" || Spkzl == "BORT" || Spkzl == "BOBT" || Spkzl == "BOHT" || Spkzl == "BOOT" || Spkzl == "BOBE") {
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[12].setEnabled(true);
                }
                else {
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[12].setEnabled(false);
                    that.exTable.SelfBankBooking = "Bank Without GST";
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[10].setEnabled(true);
                }


            },

            onChangeBankType: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                that.exTable = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                if (that.exTable.SelfBankBooking == "Bank With GST") {
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[10].setEnabled(false);
                    that.exTable.EstAdvanceAmt = "0.00";
                    sap.m.MessageBox.information("Please punch GST bill in Soft GST Software");
                }
                else {
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[10].setEnabled(true);
                }
                that.getTotEstAdvAmt();
            },

            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = oData.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);

            _fBackEndInvocationError: function (oError) {
                sap.ui.core.BusyIndicator.hide();

                var sMsg = "Backend error occurred";

                if (oError && oError.responseText) {
                    try {
                        var oErrObj = JSON.parse(oError.responseText);
                        sMsg = oErrObj?.error?.message?.value || sMsg;
                    } catch (e) {
                        sMsg = oError.responseText;
                    }
                }

                sap.m.MessageBox.error(sMsg);

            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            onChangeStartDate: function () {

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate") > this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate")) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndDate", '');
                }

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate") > this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate")) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/OfficeResumeDate", '');
                }

                this.getView().getModel("oGlobalModel").setProperty("/minEndDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));

                this.getView().getModel("oGlobalModel").setProperty("/minExpStartDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") == '') {
                    this.getView().getModel("oGlobalModel").setProperty("/minOffResumeDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                } else {
                    this.getView().getModel("oGlobalModel").setProperty("/minOffResumeDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                }

                that.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));

                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate") > this.getView().getModel("ExpenseMDL").getData()[i].StartDate) {
                            this.getView().getModel("ExpenseMDL").getData()[i].StartDate = "";
                            ExpenseMDL.refresh();
                        }

                        if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate") > this.getView().getModel("ExpenseMDL").getData()[i].EndDate) {
                            this.getView().getModel("ExpenseMDL").getData()[i].EndDate = "";
                            ExpenseMDL.refresh();
                        }

                    }
                }


                // stDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate");
                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate")) {
                //     endDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate");
                //     if (stDate <= endDate) {
                //         this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartDate", stDate);
                //     } else {
                //         sap.m.MessageBox.warning("Start Date should always be lesser than End Date", {
                //             title: "Informtion",
                //             actions: [MessageBox.Action.OK],
                //             emphasizedAction: sap.m.MessageBox.Action.OK,
                //             onClose: function (oAction) {
                //                 if (oAction === "OK") {
                //                     that.getView().getModel("AdvanceDetailsMDL").setProperty("/StartDate", '');
                //                     sVal.setValue('');
                //                 }
                //             }
                //         });
                //     }
                // }
            },

            onChangeEndDate: function () {

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") > this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate")) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/OfficeResumeDate", '');
                }
                this.getView().getModel("oGlobalModel").setProperty("/minOffResumeDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

                this.getView().getModel("oGlobalModel").setProperty("/maxExpStartDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

                this.getView().getModel("oGlobalModel").setProperty("/maxExpEndDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") < this.getView().getModel("ExpenseMDL").getData()[i].StartDate) {
                            this.getView().getModel("ExpenseMDL").getData()[i].StartDate = "";
                            ExpenseMDL.refresh();
                        }

                        if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") < this.getView().getModel("ExpenseMDL").getData()[i].EndDate) {
                            this.getView().getModel("ExpenseMDL").getData()[i].EndDate = "";
                            ExpenseMDL.refresh();
                        }

                    }
                }

                if (tourtype == "D") {
                    this.getDeputation();
                }

                // endDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate");
                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate")) {
                //     stDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate");
                //     if (endDate >= stDate) {
                //         this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndDate", endDate);
                //     } else {
                //         sap.m.MessageBox.warning("End Date should always be greater than Start Date", {
                //             title: "Informtion",
                //             actions: [MessageBox.Action.OK],
                //             emphasizedAction: sap.m.MessageBox.Action.OK,
                //             onClose: function (oAction) {
                //                 if (oAction === "OK") {
                //                     that.getView().getModel("AdvanceDetailsMDL").setProperty("/EndDate", '');
                //                     sVal.setValue('');
                //                 }
                //             }
                //         });
                //     }
                // }
                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/minDate", endDate);
            },

            getDeputation: function () {
                var StDt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate");
                var EndDt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate");

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "DEPUTATION"));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("Date1", sap.ui.model.FilterOperator.EQ, StDt));
                aFilters.push(new sap.ui.model.Filter("Date2", sap.ui.model.FilterOperator.EQ, EndDt));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetDepDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetDepDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", oData.results[0].Date1);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", oData.results[0].Date2);
                that.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", oData.results[0].Key);

            },

            onChangeLocationFrom: function () {
                LocationFrom = this.getView().byId("idCombLoctaionFrom").getValue();
                LocationFrom1 = LocationFrom.toUpperCase();
                this.getView().byId("idCombLoctaionFrom").setValue(LocationFrom1);
            },

            onChangeLocationTo: function () {
                LocationTo = this.getView().byId("idCombLoctaionTo").getValue();
                LocationTo1 = LocationTo.toUpperCase();
                this.getView().byId("idCombLoctaionTo").setValue(LocationTo1);
            },

            // onChangeLocationFromOther: function () {
            //     OtherLocationFrom = this.getView().byId("idCombOthersLF").getValue();
            //     OtherLocationFrom1 = LocationFrom.toUpperCase();
            //     this.getView().byId("idCombOthersLF").setValue(OtherLocationFrom1);
            // },

            // onChangeLocationToOther: function () {
            //     OtherLocationTo = this.getView().byId("idCombOthersLT").getValue();
            //     OtherLocationTo1 = LocationTo.toUpperCase();
            //     this.getView().byId("idCombOthersLT").setValue(OtherLocationTo1);
            // },

            onChangeDist: function (oEvt) {
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ApprxDist = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                if (regex.test(this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance")) &&
                    (ApprxDist && Number(ApprxDist) > 0)) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                } else {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "Error");
                    sap.m.MessageBox.warning("Please enter valid Approximate Distance", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },

            onChangeJoiningLoc: function () {
                var JoiningLoc = this.getView().byId("idCombTransJL").getValue();
                var JoiningLoc1 = JoiningLoc.toUpperCase();
                this.getView().byId("idCombTransJL").setValue(JoiningLoc1);
            },

            onChangeLeaseJoiningLoc: function () {
                var LeaseJoiningLoc = this.getView().byId("idCombTransQL").getValue();
                var LeaseJoiningLoc1 = LeaseJoiningLoc.toUpperCase();
                this.getView().byId("idCombTransQL").setValue(LeaseJoiningLoc1);
            },

            onChangeOwnHouseLoc: function () {
                var OwnHouseLoc = this.getView().byId("idInpTransOH").getValue();
                var OwnHouseLoc1 = OwnHouseLoc.toUpperCase();
                this.getView().byId("idInpTransOH").setValue(OwnHouseLoc1);
            },

            onChangeRelLeave: function (oEvt) {
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var TransLeave = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave");
                if (regex.test(this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave")) &&
                    (TransLeave && Number(TransLeave) > 0)) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransLeaveVs", "None");
                } else {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransLeaveVs", "Error");
                    sap.m.MessageBox.warning("Please enter valid Approximate Distance", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },

            onAddAttachmentAdvance: function (oEvent) {
                sap.ui.core.BusyIndicator.show(0);
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var oUploadCollection = oEvent.getSource();

                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    that.handleFileSelectAdvance(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }

            },

            handleFileSelectAdvance: function (oEvent) {
                var filedata = [];
                var j = 0;
                var files = oEvent.getParameters().files;

                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();

                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        filedata = {
                            Pernr: sPernr,
                            Reqid: sReqId,
                            FileName: file.name.toString(),
                            MimeType: file.type.toString(),
                            Value: base64,
                            ReqType: ""
                        };
                        //   ADI (18.08.2025)     

                        if (!AdvanceDetailsMDL.oData.Attachments) {
                            AdvanceDetailsMDL.oData.Attachments = { results: [] };
                        } else if (!AdvanceDetailsMDL.oData.Attachments.results) {
                            AdvanceDetailsMDL.oData.Attachments.results = [];
                        }

                        AdvanceDetailsMDL.oData.Attachments.results.push(filedata);
                        sap.ui.core.BusyIndicator.hide();
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (fileData) {
                            var binary = "";
                            var pt = that;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;
                }
            },

            onFileDeletedAdvance: function () {

            },

            onFilenameLengthExceedAdvance: function () {

            },

            onFileSizeExceedAdvance: function () {
                sap.m.MessageBox.error("File Size Exceeded!");
            },

            onTypeMissmatchAdvance: function () {

            },

            onUploadCompleteAdvance: function () {

            },

            onAttachmentItemOpenAdvance: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AdvanceDetailsMDL").getObject();
                if (obj.__metadata) {
                    var Media = obj.__metadata.media_src;
                    var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                    window.open(sMedia);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            onDeleteFileItemAdvance: function (oEvent) {
                var oModel = AdvanceDetailsMDL.oData.Attachments.results;
                if (oModel.length > 0) {
                    for (var i = 0; i < oModel.length; i++) {
                        if (oModel[i].FileName == oEvent.getSource().getFileName()) {
                            oModel.splice(i, 1);
                        }
                    }
                }
                AdvanceDetailsMDL.refresh();
                AdvanceDetailsMDL.updateBindings();
            },

            onPressAdd: function (oEvent) {
                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    sValidateKeyFields = [];
                    for (var i = 0; i < table.length; i++) {
                        if ((table[i].Spkzl == "BOSD")) {
                            if ((table[i].Attachment.length == 0) || (table[i].StartDate == "") || (table[i].EndDate == "") || (table[i].StartTime == "") || (table[i].EndTime == "")) {
                                var msg = "Please enter Start Date, End Date, Start Time, End Time and Attachment before adding a new row";
                                MessageBox.warning(msg, {
                                    title: "Information"
                                });
                            }
                        }
                        else if ((table[i].Sptxt == "") || (table[i].StartDate == "") || (table[i].EndDate == "") || (table[i].StartTime == "") || (table[i].EndTime == "") ||
                            (table[i].FromLocation == "") || (table[i].ToLocation == "") || (table[i].ApproxDistance == "") || (table[i].Zarea == "") || (table[i].EstAdvanceAmt == "")) {
                            var msg = "Please enter all the fields in the selected row before adding a new row";
                            MessageBox.warning(msg, {
                                title: "Information"
                            });
                        }
                        else {
                            var sString = encodeURIComponent(table[i].Sptxt + table[i].StartDate + table[i].EndDate + table[i].StartTime + table[i].EndTime);
                            sValidateKeyFields.push(sString);
                        }
                    }
                }

                if (sValidateKeyFields.length > 1) {
                    for (var i = 0; i < sValidateKeyFields.length; i++) {
                        if (sValidateKeyFields[i + 1] == sValidateKeyFields[i]) {
                            var msg1 = "Expense Type, Start Date & Time, End Date & Time cannot be same for any 2 rows!";
                            MessageBox.warning(msg1, {
                                title: "Information"
                            });
                        }
                    }
                }

                if (msg == undefined && msg1 == undefined) {
                    that._getExpenseType();

                    var Model = this.getView().getModel("ExpenseMDL").getData();
                    Model.push({
                        "Sptxt": "",
                        "StartDate": "",
                        "EndDate": "",
                        "StartTime": "",
                        "EndTime": "",
                        "FromLocation": "",
                        "ToLocation": "",
                        // "OthersFromLoc": "",
                        // "OthersToLoc": "",
                        "ApproxDistance": "",
                        "Zarea": "",
                        "EligibilityAmt": "",
                        "EstAdvanceAmt": "",
                        "SanctionedAmt": "",
                        "SelfBankBooking": "",
                        "ReqComments": "",
                        "Status": "",
                        "Attachment": [],
                    });
                    this.getView().getModel("ExpenseMDL").setData(Model);

                    var oTable = this.getView().byId("idAdvanceExpenseTable").getItems();
                    var value = table.length;
                    oTable[value - 1].setSelected(true);

                    for (var i = 0; i < (oTable.length - 1); i++) {
                        for (var j = 0; j < 16; j++) {
                            that.getView().byId("idAdvanceExpenseTable").getItems()[i].getCells()[j].setEnabled(false);
                        }
                    }

                }

                // if (this.getView().byId("idAdvanceExpenseTable").getItems().length != 0) {
                //     var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                //     if ((table.Sptxt == "") || (table.StartDate == "") || (table.EndDate == "") || (table.StartTime == "") || (table.EndTime == "") ||
                //         (table.FromLocation == "") || (table.ToLocation == "") || (table.ApproxDistance == "") || (table.EstAdvanceAmt == "") ) {
                //         var msg = "Please enter all the fields in the selected row before adding a new row";
                //         MessageBox.warning(msg, {
                //             title: "Information"
                //         });
                //     }
                //     else {
                //         // this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                //         var Model = this.getView().getModel("ExpenseMDL").getData();
                //         Model.push({
                //             "Sptxt": "",
                //             "StartDate": "",
                //             "EndDate": "",
                //             "StartTime": "",
                //             "EndTime": "",
                //             "FromLocation": "",
                //             "ToLocation": "",
                //             "OthersFromLoc": "",
                //             "OthersToLoc": "",
                //             "ApproxDistance": "",
                //             "EstAdvanceAmt": "",
                //             "ReqComments": "",
                //             "Attachment": [],
                //         });
                //         this.getView().getModel("ExpenseMDL").setData(Model);
                //         var oTable = this.getView().byId("idAdvanceExpenseTable");
                //         var rowSet = oTable.getItems();
                //         var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/");
                //         rowSet[table.length - 1].setSelected(true);
                //         // var oTable = this.getView().byId("idAdvanceExpenseTable");
                //         // var rowSet = oTable.getItems();
                //         // for (var i = 0; i < rowSet.length; i++) {
                //         //     rowSet[i].setSelected(true);
                //         // }
                //     }
                // } else {
                //     // this.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                //     var Model = this.getView().getModel("ExpenseMDL").getData();
                //     Model.push({
                //         "Sptxt": "",
                //         "StartDate": "",
                //         "EndDate": "",
                //         "StartTime": "",
                //         "EndTime": "",
                //         "FromLocation": "",
                //         "ToLocation": "",
                //         "OthersFromLoc": "",
                //         "OthersToLoc": "",
                //         "ApproxDistance": "",
                //         "EstAdvanceAmt": "",
                //         "ReqComments": "",
                //         "Attachment": [],
                //     });
                //     this.getView().getModel("ExpenseMDL").setData(Model);
                //     var oTable = this.getView().byId("idAdvanceExpenseTable");
                //     var rowSet = oTable.getItems();
                //     var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/");
                //     rowSet[table.length - 1].setSelected(true);
                //     // var oTable = this.getView().byId("idAdvanceExpenseTable");
                //     // var rowSet = oTable.getItems();
                //     // for (var i = 0; i < rowSet.length; i++) {
                //     //     rowSet[i].setSelected(true);
                //     // }
                // }

            },

            onPressDelete: function (oEvent) {
                var selectedItem = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var oModel = this.getView().getModel("ExpenseMDL");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("ExpenseMDL").setData(oData);
                that.getTotEstAdvAmt();
            },

            onAdvanceExpenseChange: function (oEvent) {
                var Path = oEvent.getParameters("listItem").listItem.getBindingContext("ExpenseMDL").getPath().split("/")[1];
                // var Path = oEvent.getParameters("selectedItem").listItem.getBindingContext("ExpenseMDL").getObject().getPath();
                for (var j = 0; j < 16; j++) {
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[j].setEnabled(true);
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[9].setEnabled(false);
                    that.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[15].setEnabled(false);
                }

                var oTable = this.getView().byId("idAdvanceExpenseTable").getItems();
                for (var i = 0; i < (oTable.length); i++) {
                    var value = oTable[i].getSelected();
                    if (value == false) {
                        for (var j = 0; j < 16; j++) {
                            that.getView().byId("idAdvanceExpenseTable").getItems()[i].getCells()[j].setEnabled(false);
                        }
                    }
                }
            },

            onChangeExpenseStartDate: function (oEvent) {

                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                if ((that.getView().getModel("ExpenseMDL").getData()[Path].StartDate) > (that.getView().getModel("ExpenseMDL").getData()[Path].EndDate)) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].EndDate = "";
                    ExpenseMDL.refresh();
                }

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].StartDate) > (that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"))) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].StartDate = "";
                    ExpenseMDL.refresh();
                }

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].StartDate) < (that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"))) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].StartDate = "";
                    ExpenseMDL.refresh();
                }

                this.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("ExpenseMDL").getData()[Path].StartDate);

                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate") > this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate = "";
                // }
                // var otable = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                // var ExpStDate = otable.StartDate;
                // var ExpEndDate = otable.EndDate;

                // if (ExpStDate > ExpEndDate) {
                //     otable.EndDate = "";
                // }

                // this.getView().getModel("oGlobalModel").setProperty("/minEndDate", ExpStDate);

            },

            onChangeExpenseEndDate: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].EndDate) < this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate")) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].EndDate = "";
                    ExpenseMDL.refresh();
                }

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].EndDate) > this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate")) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].EndDate = "";
                    ExpenseMDL.refresh();
                }

                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") > this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate")) {
                //     this.getView().getModel("AdvanceDetailsMDL").setProperty("/OfficeResumeDate", '');
                // }
                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/minOffResumeDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

            },


            onChangeExpenseLocationFrom: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                LocationFrom = that.getView().getModel("ExpenseMDL").getData()[Path].FromLocation;
                LocationFrom1 = LocationFrom.toUpperCase();
                that.getView().getModel("ExpenseMDL").getData()[Path].FromLocation = LocationFrom1;
                ExpenseMDL.refresh();
                // LocationFrom = this.getView().byId("idExpenseFromLocation").getValue();
                // LocationFrom1 = LocationFrom.toUpperCase();
                // this.getView().byId("idExpenseFromLocation").setValue(LocationFrom1);
            },

            onChangeExpenseLocationTo: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                LocationTo = that.getView().getModel("ExpenseMDL").getData()[Path].ToLocation;
                LocationTo1 = LocationTo.toUpperCase();
                that.getView().getModel("ExpenseMDL").getData()[Path].ToLocation = LocationTo1;
                ExpenseMDL.refresh();
                // LocationTo = this.getView().byId("idToLocation").getSelectedItem().getText();
                // if (LocationTo === "Others" || LocationTo === "OTHERS") {
                //     this.getView().byId("idToOtherLocation").setVisible(true);
                // }
                // else {
                //     this.getView().byId("idToOtherLocation").setVisible(false);
                // }
            },

            onChangeExpenseDist: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ExpApprxDist = that.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance;
                var expenseType = that.getView().getModel("ExpenseMDL").getData()[Path].Spkzl;
                if (regex.test(that.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance) &&
                    (ExpApprxDist && Number(ExpApprxDist) > 0)) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                    this.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance = parseFloat(ExpApprxDist).toFixed(2);
                    ExpenseMDL.refresh();
                } else {
                    if (ExpApprxDist && Number(ExpApprxDist) == 0 &&
                        (expenseType == "BH50" || expenseType == "BH25" || expenseType == "BH75" || expenseType == "BHFH" || expenseType == "BOHE" || expenseType == "BOCT")) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                        this.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance = parseFloat(ExpApprxDist).toFixed(2);
                        ExpenseMDL.refresh();
                    }
                    else {
                        this.getView().getModel("ExpenseMDL").setProperty("/ApproxDistanceVs", "Error");
                        sap.m.MessageBox.warning("Please enter valid Approximate Distance", {
                            title: "Error",
                            actions: [sap.m.MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    sVal.setValue('');
                                }
                            }
                        });
                    }
                }
                // var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                //     sVal = oEvt.getSource();
                // var ExpApprxDist = this.getView().getModel("ExpenseMDL").getProperty("/ApproxDistance");
                // if (regex.test(this.getView().getModel("ExpenseMDL").getProperty("/ApproxDistance")) &&
                //     (ExpApprxDist && Number(ExpApprxDist) > 0)) {
                //     this.getView().getModel("ExpenseMDL").setProperty("/ApproxDistanceVs", "None");
                // } else {
                //     this.getView().getModel("ExpenseMDL").setProperty("/ApproxDistanceVs", "Error");
                //     sap.m.MessageBox.warning("Invalid Entry for Distance", {
                //         title: "Error",
                //         actions: [sap.m.MessageBox.Action.OK],
                //         emphasizedAction: sap.m.MessageBox.Action.OK,
                //         onClose: function (oAction) {
                //             if (oAction === "OK") {
                //                 sVal.setValue('');
                //             }
                //         }
                //     });
                // }
            },

            onChangeCityAreaTo: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var CityAreaTo = that.getView().getModel("ExpenseMDL").getData()[Path].Zarea;
                var CityAreaTo1 = CityAreaTo.toUpperCase();
                that.getView().getModel("ExpenseMDL").getData()[Path].Zarea = CityAreaTo1;
                ExpenseMDL.refresh();

                that.exTable = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                var Spkzl = that.exTable.Spkzl;
                var Zarea = that.exTable.Zarea;

                //   // Added by ADII on 18.04.2026

                var oRow = oEvent.getSource()
                    .getBindingContext("ExpenseMDL")
                    .getObject();

                var oStartDate = oRow.StartDate;
                var oEndDate = oRow.EndDate;


                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == undefined) {
                    SubType = "";
                } else {
                    SubType = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                }

                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("DeptValue3", sap.ui.model.FilterOperator.EQ, "REQ"));
                aFilters.push(new sap.ui.model.Filter("DeptValue4", sap.ui.model.FilterOperator.EQ, Spkzl));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, SubType));
                aFilters.push(new sap.ui.model.Filter("DeptValue5", sap.ui.model.FilterOperator.EQ, Zarea));

                // Added by ADII on 18.04.2026        



                if (oStartDate) {
                    aFilters.push(
                        new sap.ui.model.Filter(
                            "Date1",
                            sap.ui.model.FilterOperator.EQ,
                            oStartDate
                        )
                    );
                }

                if (oEndDate) {
                    aFilters.push(
                        new sap.ui.model.Filter(
                            "Date2",
                            sap.ui.model.FilterOperator.EQ,
                            oEndDate
                        )
                    );
                }
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Eligibility"));

                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetEligibiltySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetEligibiltySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var data = that.getView().getModel("ExpenseMDL").getData();
                if (oData.results.length != 0) {
                    that.exTable.EligibilityAmt = (oData.results[0].DeptValue2 === "") ? "0" : oData.results[0].DeptValue2;
                } else {
                    that.exTable.EligibilityAmt = "0";
                }
                //that.exTable.EligibilityAmt = (oData.results[0].DeptValue2 === "") ? "0" : oData.results[0].DeptValue2;
                // data[0].EligibilityAmt = (oData.results[0].DeptValue2 === "") ? "0" : oData.results[0].DeptValue2;
                that.getView().getModel("ExpenseMDL").updateBindings();
            },

            onChangeEstAdvAmt: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ExpEstAdvAmt = that.getView().getModel("ExpenseMDL").getData()[Path].EstAdvanceAmt;
                if (regex.test(that.getView().getModel("ExpenseMDL").getData()[Path].EstAdvanceAmt) &&
                    (ExpEstAdvAmt && Number(ExpEstAdvAmt) > 0)) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/EstAdvanceAmtVs", "None");
                    this.getView().getModel("ExpenseMDL").getData()[Path].EstAdvanceAmt = parseFloat(ExpEstAdvAmt).toFixed(2);
                    ExpenseMDL.refresh();
                    that.getTotEstAdvAmt();
                } else {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/EstAdvanceAmtVs", "Error");
                    sap.m.MessageBox.warning("Please enter valid Advance Amount", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", "");
                }

                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", "");
                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");
                // var amt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt");
                // var SanTotamt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                // var oTable = this.getView().getModel("ExpenseMDL");
                // var rowSet = oTable.getData();
                // for (var i = 0; i < rowSet.length; i++) {
                //     var totamt = Number(amt) + Number(rowSet[i].EstAdvanceAmt);
                //     var totamt1 = Number(SanTotamt) + Number(rowSet[i].SanctionedAmt);
                //     amt = totamt;
                //     SanTotamt = totamt1;
                // }

                // var Advamt = totamt.toString();
                // var Advamt1 = totamt1.toString();
                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", Advamt);
                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", Advamt1);


            },

            getTotEstAdvAmt: function () {
                var oTable = this.getView().getModel("ExpenseMDL");
                var rowSet = oTable.getData();
                var totamt = 0;
                var SanTotamt = 0;
                if (rowSet.length > 0) {
                    for (var i = 0; i < rowSet.length; i++) {
                        totamt = totamt + Number(rowSet[i].EstAdvanceAmt);
                        SanTotamt = SanTotamt + Number(rowSet[i].SanctionedAmt);
                    }
                    var Advamt = totamt.toString();
                    var SanTotamt1 = SanTotamt.toString();
                    // this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", Advamt);
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", parseFloat(Advamt).toFixed(2));
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", parseFloat(SanTotamt1).toFixed(2));
                }
                else {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", "");
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");
                }
            },

            onPressUpload: function (oEvent) {

                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                if (that.getView().getModel("ExpenseMDL").getData()[Path].Attachment.length == 0) {
                    that.getView().getModel("ProjectData").setData([]);
                } else if (that.getView().getModel("ExpenseMDL").getData()[Path].Attachment.length == 1) {
                    that.getView().getModel("ProjectData").setData(that.getView().getModel("ExpenseMDL").getData()[Path].Attachment);
                }
                else if (that.getView().getModel("ExpenseMDL").getData()[Path].Attachment.results.length == 1) {
                    that.getView().getModel("ProjectData").setData(that.getView().getModel("ExpenseMDL").getData()[Path].Attachment.results);
                }
                else {
                    that.getView().getModel("ProjectData").setData([]);
                    // that.getView().getModel("oGlobalModel").setProperty("/OkEnable", true);
                }
                that.getView().getModel("ProjectData").updateBindings();
                that.getView().getModel("oGlobalModel").setProperty("/OkEnable", false);
                // }

                if (!this._idOpenDialogAttachment) {
                    this._idOpenDialogAttachment = sap.ui.xmlfragment("ClaimAttachment",
                        "ztramreq.Fragment.AdvanceAttachment", this);
                    this.getView().addDependent(this._idOpenDialogAttachment);
                }
                // this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                this.table = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();

                this._idOpenDialogAttachment.open();
            },

            //Event triggered on Attachment Dialog OK button is triggered
            onPressOKAttachment: function (oEvent) {

                var oUploadCollection = sap.ui.core.Fragment.byId("ClaimAttachment", "UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;

                if (AttLength > 0) {
                    var oModel = this.getView().getModel("ProjectData");
                    var oModelData = oModel.getData();
                    if (oModelData.length == 1) {
                        var aFinalAttachArray = [];
                        var aAttachObj = {
                            Pernr: sPernr,
                            Reqid: "",
                            FileName: oModelData[0].FileName,
                            MimeType: oModelData[0].MimeType,
                            Value: oModelData[0].Value
                        };
                        aFinalAttachArray.push(aAttachObj);
                        //var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                        // var results = [];
                        //table.Attachment = results;
                        //table.Attachment.results = aFinalAttachArray;
                        // table.Attachment = aFinalAttachArray;
                        // this.table.Attachment = aAttachObj;
                        this.table.Attachment = aFinalAttachArray;
                    }
                    else if (oModelData.Attachment.length == 1) {
                        var aFinalAttachArray = [];
                        var aAttachObj = {
                            Pernr: sPernr,
                            Reqid: "",
                            FileName: oModelData.Attachment[0].FileName,
                            MimeType: oModelData.Attachment[0].MimeType,
                            Value: oModelData.Attachment[0].Value
                        };
                        aFinalAttachArray.push(aAttachObj);
                        this.table.Attachment = aFinalAttachArray;
                    }
                    // var model = this.getView().getModel("ExpenseMDL").getData();
                    // for (var i = 0; i < model.length; i++) {
                    //     if (model[i].Attachment.length > 0) {
                    //         model[i + 1].Attachment = aFinalAttachArray;
                    //     }
                    //     else {
                    //         model[i].Attachment = aFinalAttachArray;
                    //     }
                    // }

                }
                oUploadCollection.removeAllItems();
                this._idOpenDialogAttachment.close();
            },

            onPressCancelAttachment: function () {
                this._idOpenDialogAttachment.close();
                // this.byId("idOpenDialogAttachment").close();
            },

            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                oEvent.getSource().removeAllItems(); //Not allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }

            },

            onFileDeleted: function (oEvent) {
                // MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    // if (ftype === "image/jpeg") {
                    //     ftype1 = ".JPG";
                    // } else if (ftype === "application/kswps") {
                    //     ftype1 = ".PDF";
                    // } else {
                    //     ftype1 = ftype;
                    // }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            FileName: fname.toString(),
                            MimeType: ftype.toString(),
                            Value: base64
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        oModelData.Attachment = []; // not allowing multiple file upload
                        oModelData.Attachment.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
                that.getView().getModel("oGlobalModel").setProperty("/OkEnable", true);

            },

            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            onattachItemOpen: function (oEvent) {
                // var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                // window.open(obj.URI);
                var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                if (obj.__metadata) {
                    var Media = obj.__metadata.media_src;
                    var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                    window.open(sMedia);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            onPressFileLink: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                window.open(obj.URI);

            },

            onDeleteFileItem: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                if (oModel.oData.length > 0) {
                    for (var i = 0; i < oModel.oData.length; i++) {
                        if (oModel.oData[i].FileName == oEvent.getSource().getFileName()) {
                            oModel.oData.splice(i, 1);
                        }
                    }
                }
                oModel.refresh();
                oModel.updateBindings();
                that.getView().getModel("ProjectData").setData([]);
            },

            // onStartUpload: function (oEvent) {
            //     var oUploadCollection = this.getView().byId("UploadCollection");
            //     var cFiles = oUploadCollection.getItems().length;
            //     var uploadInfo = cFiles + " file(s)";

            //     var UI_items = oUploadCollection.getItems();
            //     var oModelData = this.getView().getModel("ProjectData").getData();
            //     if (oModelData.Attachment.length > 0) {
            //         for (var i = 0; i < oModelData.Attachment.length; i++) {
            //             var attachFound = false;
            //             var oModelData_fileName = oModelData.Attachment[i].FileContent.name;
            //             for (var j = 0; j < UI_items.length; j++) {
            //                 if (oModelData.Attachment[i].FileContent.name == UI_items[j].getFileName()) {
            //                     attachFound = true;
            //                 }
            //             }
            //             if (attachFound == false) {
            //                 oModelData.Attachment.splice(i, 1);
            //                 // i = -1; //should always start the first for-loop from i=0, if an item unmatches and removed
            //             }
            //         }
            //     }

            //     if (cFiles > 0) {
            //         oUploadCollection.upload();
            //         //MessageToast.show("Method Upload is called (" + uploadInfo + ")");
            //         // MessageBox.information("Uploaded " + uploadInfo);
            //     }
            // },

            // onBeforeUploadStarts: function (oEvent) {
            //     var oModel = this.getView().getModel("ProjectData");
            //     var oModelData = oModel.getData();
            //     var iLength = oModelData.Attachment.length;
            //     for (var k = 0; k < iLength; k++) {
            //         var p = 0;
            //         // Header Slug
            //         var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
            //             name: "slug",
            //             value: oEvent.getParameter("fileName")
            //         });
            //         oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            //         var that = this;
            //         var i = this.getView().getModel();
            //         var c = new sap.m.UploadCollectionParameter({
            //             name: "x-csrf-token",
            //             value: i.getSecurityToken()
            //         });
            //         this.token = c.getProperty("value");
            //         // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachment[k].FileContent.name;
            //         var oPf_No = this.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
            //         this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachment[k].FileContent.name + "|" + "TourRequest";
            //         var e = {
            //             "x-csrf-token": this.token,
            //             slug: this.slug
            //         };
            //         // sap.ui.core.BusyIndicator.show(0);
            //         jQuery.ajax({
            //             type: "POST",
            //             url: oServiceModel.sServiceUrl + "/Attachmentet",
            //             headers: e,
            //             cache: false,
            //             contentType: false,
            //             processData: false,
            //             data: oModelData.Attachment[k].FileContent,
            //             async: true,
            //             success: function (e) {
            //                 p++;
            //                 if (iLength === p) {
            //                     // sap.ui.core.BusyIndicator.hide();
            //                     oModelData.Attachment = [];
            //                     MessageToast.show("Uploaded successfully");
            //                 }
            //             },
            //             error: function (e) {
            //                 // sap.ui.core.BusyIndicator.hide();
            //                 var o = new DOMParser;
            //                 var a = o.parseFromString(e.responseText, "application/xml");
            //                 MessageToast.show(a.documentElement.textContent);
            //                 //d.getView().getModel("ProjectData").getData().Description = "";
            //                 that.getView().getModel("ProjectData").refresh(true);
            //             }
            //         })
            //     }
            // },

            // onUploadComplete: function (oEvent) {
            //     var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
            //     setTimeout(function () {
            //         var oUploadCollection = this.getView().byId("UploadCollection");

            //         for (var i = 0; i < oUploadCollection.getItems().length; i++) {
            //             if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
            //                 oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
            //                 break;
            //             }
            //         }

            //         // delay the success message in order to see other messages before
            //         // MessageToast.show("Event uploadComplete triggered");
            //     }.bind(this), 8000);
            // },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },


            resetPageData: function () {
                sReqId = "";

                var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    //OtherPerrn case

                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                        success: (that._fGetAdvanceHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                        success: (that._fGetAdvanceHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
            },

            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = false;
                var errMsg, label, label1;
                var msg = "Please enter all mandatory fields to submit the request: ";
                var arr = {};

                if (tourtype == "J") {
                    arr = [
                        "idCombTourTyp",
                        "idDPReqDtTmFrom",
                        "idDPReqDtTmTo",
                        "idCombLoctaionFrom",
                        "idCombLoctaionTo",
                        "idInpAppDis",
                        "idDPOfficeRD",
                        "idDPTransJD",
                        "idCombTransJL",
                        // "idExpenseType",
                        // "idExpenseDateFrom",
                        // "idExpenseDateTo",
                        // "idExpenseTimeFrom",
                        // "idExpenseTimeTo",
                        // "idExpenseFromLocation",
                        // "idExpenseToLocation",
                        // "idExpenseApprxDist",
                        // "idExpenseEstAdvAmt",
                        // "UploadCollection",
                    ];
                }
                else if (tourtype == "A" || tourtype == "E") {
                    arr = [
                        "idCombTourTyp",
                        "idDPReqDtTmFrom",
                        "idDPReqDtTmTo",
                        "idCombLoctaionFrom",
                        "idCombLoctaionTo",
                        "idInpAppDis",
                        "idDPOfficeRD",
                        "idSubTourType",
                    ];
                }
                else {
                    arr = [
                        "idCombTourTyp",
                        "idDPReqDtTmFrom",
                        "idDPReqDtTmTo",
                        "idCombLoctaionFrom",
                        "idCombLoctaionTo",
                        "idInpAppDis",
                        "idDPOfficeRD",
                        // "idExpenseType",
                        // "idExpenseDateFrom",
                        // "idExpenseDateTo",
                        // "idExpenseTimeFrom",
                        // "idExpenseTimeTo",
                        // "idExpenseFromLocation",
                        // "idExpenseToLocation",
                        // "idExpenseApprxDist",
                        // "idExpenseEstAdvAmt",
                        // "UploadCollection",
                    ];
                }

                for (let i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    // if (item == "UploadCollection") {
                    //     var oUploadCollection = this.getView().byId("UploadCollection"),
                    //         AttLength = oUploadCollection.getItems().length;
                    //     if (AttLength == 0) {
                    //         label = 'Document'
                    //         if (errMsg == undefined || errMsg == "") {
                    //             errMsg = " <li> " + label + " </li> ";
                    //         } else {
                    //             errMsg = errMsg + " <li> " + label + " </li> ";
                    //         }
                    //         // ValidateFlag = true;
                    //     }
                    // }
                    // else {
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {

                        // that.getView().byId(item).setValueState("Error");
                        // var label,errMsg;
                        switch (item) {
                            case 'idCombTourTyp':
                                label = 'Tour Type'
                                break;
                            case 'idDPReqDtTmFrom':
                                label = 'Form Date'
                                break;
                            case 'idDPReqDtTmTo':
                                label = 'To Date'
                                break;

                            case 'idCombLoctaionFrom':
                                label = 'From Location'
                                break;

                            case 'idCombLoctaionTo':
                                label = 'To Location'
                                break;
                            case 'idInpAppDis':
                                label = 'Approximate Distance'
                                break;
                            case 'idDPOfficeRD':
                                label = 'Office Resume Date'
                                break;
                            case 'idDPTransJD':
                                label = 'Joining Date at new location'
                                break;
                            case 'idCombTransJL':
                                label = 'Joining Location'
                                break;
                            case 'idDPTransQ':
                                label = 'Lease/Quarter Date at Joining Location'
                                break;
                            case 'idCombTransQL':
                                label = 'Lease/Quarter Joining Location'
                                break;
                            case 'idInpRelLeave':
                                label = 'Leave/Tour taken during Relocation Process'
                                break;
                            default:
                                break;
                        }
                        if (errMsg == undefined || errMsg == "") {
                            errMsg = " <li> " + label + " </li> ";
                        } else {
                            errMsg = errMsg + " <li> " + label + " </li> ";
                        }
                        ValidateFlag = true;
                        // return false;
                    }

                    // }

                }

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid") == "" && this.getView().byId("UploadCollection2").getItems().length == 0) {
                    ValidateFlag = true;
                    if (errMsg == undefined || errMsg == "") {
                        errMsg = " <li> " + "Tour Approval Letter(if Reference Request ID is not used)" + " </li> ";
                    } else {
                        errMsg = errMsg + " <li> " + "Tour Approval Letter(if Reference Request ID is not used)" + " </li> ";
                    }
                }

                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    sValidateKeyFields = [];
                    for (var i = 0; i < table.length; i++) {
                        if ((table[i].Spkzl == "BOSD")) {
                            if ((table[i].Attachment.length == 0) || (table[i].StartDate == "") || (table[i].EndDate == "") || (table[i].StartTime == "") || (table[i].EndTime == "")) {
                                ValidateFlag = true;
                                if (errMsg == undefined || errMsg == "") {
                                    errMsg = " <li> " + "Expense - Start Date, End Date, Start Time, End Time and Attachment" + " </li> ";
                                } else {
                                    errMsg = errMsg + " <li> " + "Expense - Start Date, End Date, Start Time, End Time and Attachment" + " </li> ";
                                }
                                // break;
                            }
                        }
                        // else if ((table[i].Spkzl == "BOSD") && ((table[i].Attachment.length !== 0) || (table[i].StartDate !== "") || (table[i].EndDate !== "") || (table[i].StartTime !== "") || (table[i].EndTime !== ""))) {
                        //     ValidateFlag = false;
                        // }
                        else if ((table[i].Sptxt == "") || (table[i].StartDate == "") || (table[i].EndDate == "") || (table[i].StartTime == "") || (table[i].EndTime == "") ||
                            (table[i].FromLocation == "") || (table[i].ToLocation == "") || (table[i].ApproxDistance == "") || (table[i].Zarea == "") || (table[i].EstAdvanceAmt == "")) {
                            ValidateFlag = true;
                            if (errMsg == undefined || errMsg == "") {
                                errMsg = " <li> " + "Expenses" + " </li> ";
                            } else {
                                errMsg = errMsg + " <li> " + "Expenses" + " </li> ";
                            }
                            // MessageBox.error(msg, {
                            //     title: "Error"
                            // });
                        }
                        else {
                            var sString = encodeURIComponent(table[i].Sptxt + table[i].StartDate + table[i].EndDate + table[i].StartTime + table[i].EndTime);
                            sValidateKeyFields.push(sString);
                        }
                    }
                }

                if (sValidateKeyFields.length > 1) {
                    for (var i = 0; i < sValidateKeyFields.length; i++) {
                        if (sValidateKeyFields[i + 1] == sValidateKeyFields[i]) {
                            ValidateFlag = true;
                            // var msg = "Expense Type, Start Date & Time, End Date & Time cannot be same for any 2 rows!";
                            if (errMsg == undefined || errMsg == "") {
                                errMsg = " <li> " + "Expense Type, Start Date & Time, End Date & Time cannot be same for any 2 rows!" + " </li> ";
                            } else {
                                errMsg = errMsg + " <li> " + "Expense Type, Start Date & Time, End Date & Time cannot be same for any 2 rows!" + " </li> ";
                            }
                        }
                    }
                }

                if (ValidateFlag === true) {
                    sap.m.MessageBox.error(msg, {
                        title: "Error",
                        details: '<p><strong></strong></p>\n' +
                            '<ul>' + errMsg +
                            '</ul>',
                    });
                    return false;
                } else {
                    return true;
                }
            },

            validateAllFormFields: function () {

                var isFormValid = true;
                isFormValid = this.validateClaimRequestFormFields() && isFormValid;

                return isFormValid;
            },
            validateClaimRequestFormFields: function () {
                var oProjForm = this.getView().byId("CreateRequestForm"),
                    isFormValid = true;
                var oProjFormContents = oProjForm.getContent();
                isFormValid = this.validateFormRequiredFields(oProjFormContents);
                return isFormValid;
            },
            validateFormRequiredFields: function (oProjFormContents) {
                var isRequiredFormValid = true;
                if (oProjFormContents !== undefined && oProjFormContents !== null && oProjFormContents.length > 0) {
                    oProjFormContents.forEach(function (oFormElemnt) {
                        if (oFormElemnt instanceof sap.m.Input) {
                            oFormElemnt.setValueState("None");
                            if (oFormElemnt.getRequired() === true && (oFormElemnt.getValue() === "" ||
                                oFormElemnt.getValue().trim().length === 0) && oFormElemnt.getEnabled() === true) {
                                oFormElemnt.setValueState("Error");
                                isRequiredFormValid = false;
                            }
                        } else if (oFormElemnt instanceof sap.m.ComboBox) {
                            oFormElemnt.setValueState("None");
                            if (oFormElemnt.getRequired() === true && (oFormElemnt.getSelectedItem() === null &&
                                oFormElemnt.getValue() === "") && oFormElemnt.getEnabled() === true) {
                                oFormElemnt.setValueState("Error");
                                isRequiredFormValid = false;
                            }
                        } else if (oFormElemnt instanceof sap.m.DatePicker) {
                            oFormElemnt.setValueState("None");
                            if (oFormElemnt.getRequired() === true && (oFormElemnt.getValue() === "" ||
                                oFormElemnt.getValue().trim().length === 0) && oFormElemnt.getEnabled() === true) {
                                oFormElemnt.setValueState("Error");
                                isRequiredFormValid = false;
                            }
                        }
                    });
                }
                return isRequiredFormValid;
            },

            // Submit Button
            onPressSubmit: function () {

                if (this.onCreateReqValidate()) {

                    // that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", false);
                    var AdvanceData = {};

                    //Req ID
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (sOthersPernr !== "") { //otherPernr
                        sReqId = "TV" + oDatTime + sOthersPernr.substring(3);
                    } else { //pernr
                        sReqId = "TV" + oDatTime + sPernr.substring(3);
                    }

                    var oTable = this.getView().getModel("ExpenseMDL");
                    var rowSet = oTable.getData();
                    for (var i = 0; i < rowSet.length; i++) {
                        rowSet[i].Pernr = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                        rowSet[i].Reqid = sReqId;
                    }

                    var results = [];
                    AdvanceData.TourExpense = {};

                    //Header Data
                    AdvanceData.Reqid = sReqId;
                    AdvanceData.Status = "S";
                    if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/StatusText") == "Sanctioned") {
                        AdvanceData.lv_flag = "X";
                        AdvanceData.claimSancreqID = reqid;
                    }
                    else {
                        AdvanceData.lv_flag = "";
                        AdvanceData.claimSancreqID = "";
                    }

                    // RequestData.Pernr = sPernr;
                    // RequestData.RequestingPernr = sOthersPernr;

                    AdvanceData.Pernr = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                    AdvanceData.LoginPernr = sLoginPernr;
                    AdvanceData.Kzrea = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                    AdvanceData.Retxt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Retxt");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == undefined ||
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == null) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/Subty", "");
                        AdvanceData.Subty = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }
                    else {
                        AdvanceData.Subty = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext") == undefined ||
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext") == null) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/Stext", "");
                        AdvanceData.Stext = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext");
                    }
                    else {
                        AdvanceData.Stext = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext");
                    }
                    AdvanceData.StartDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate");
                    AdvanceData.EndDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate");
                    AdvanceData.StartTime = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartTime");
                    AdvanceData.EndTime = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndTime");
                    AdvanceData.FromLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/FromLocation");
                    // AdvanceData.OthersFromLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersFromLoc");
                    AdvanceData.ToLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ToLocation");;
                    // AdvanceData.OthersToLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersToLoc");
                    AdvanceData.ApproxDistance = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                    AdvanceData.OfficeResumeDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate");
                    AdvanceData.ReqComments = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ReqComments");
                    AdvanceData.TourClaimAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt") == "") {
                        AdvanceData.TourClaimAmt = "0";
                    }
                    else {
                        AdvanceData.TourClaimAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt");
                    }
                    // AdvanceData.TourExpense.results = this.getView().getModel("ExpenseMDL").getData();
                    // for (var i = 0; i < AdvanceData.TourExpense.results.length; i++) {
                    //     if (AdvanceData.TourExpense.results[i].EligibilityAmt == undefined || AdvanceData.TourExpense.results[i].EligibilityAmt == "") {
                    //         AdvanceData.TourExpense.results[i].EligibilityAmt = "0";
                    //     }

                    // }
                    AdvanceData.TourExpense = this.getView().getModel("ExpenseMDL").getData();
                    for (var i = 0; i < AdvanceData.TourExpense.length; i++) {
                        if (AdvanceData.TourExpense[i].EligibilityAmt == undefined || AdvanceData.TourExpense[i].EligibilityAmt == "") {
                            AdvanceData.TourExpense[i].EligibilityAmt = "0";
                        }
                        if (AdvanceData.TourExpense[i].StartDate == undefined || AdvanceData.TourExpense[i].StartDate == "") {
                            AdvanceData.TourExpense[i].StartDate = null;
                        }
                        if (AdvanceData.TourExpense[i].EndDate == undefined || AdvanceData.TourExpense[i].EndDate == "") {
                            AdvanceData.TourExpense[i].EndDate = null;
                        }
                        if (AdvanceData.TourExpense[i].StartTime == undefined || AdvanceData.TourExpense[i].StartTime == "") {
                            AdvanceData.TourExpense[i].StartTime = null;
                        }
                        if (AdvanceData.TourExpense[i].EndTime == undefined || AdvanceData.TourExpense[i].EndTime == "") {
                            AdvanceData.TourExpense[i].EndTime = null;
                        }
                        if (AdvanceData.TourExpense[i].ApproxDistance == undefined || AdvanceData.TourExpense[i].ApproxDistance == "") {
                            AdvanceData.TourExpense[i].ApproxDistance = "0";
                        }
                        if (AdvanceData.TourExpense[i].EstAdvanceAmt == undefined || AdvanceData.TourExpense[i].EstAdvanceAmt == "") {
                            AdvanceData.TourExpense[i].EstAdvanceAmt = "0";
                        }
                        if (AdvanceData.TourExpense[i].SanctionedAmt == undefined || AdvanceData.TourExpense[i].SanctionedAmt == "") {
                            AdvanceData.TourExpense[i].SanctionedAmt = "0";
                        }

                    }
                    // AdvanceData.TourExpense.results = this.getView().getModel("ExpenseMDL").getData();
                    // AdvanceData.TourExpense = this.getView().getModel("ExpenseMDL").getData();
                    AdvanceData.TourReqReqid = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid");

                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate") == "") {
                        AdvanceData.TransJoinDate = null;
                    }
                    else {
                        AdvanceData.TransJoinDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinLoc") == undefined) {
                        AdvanceData.TransJoinLoc = "";
                    }
                    else {
                        AdvanceData.TransJoinLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinLoc");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter") == "") {
                        AdvanceData.TransQuarter = null;
                    }
                    else {
                        AdvanceData.TransQuarter = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarterLoc") == undefined) {
                        AdvanceData.TransQuarterLoc = "";
                    }
                    else {
                        AdvanceData.TransQuarterLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarterLoc");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransOwnHouse") == undefined) {
                        AdvanceData.TransOwnHouse = "";
                    }
                    else {
                        AdvanceData.TransOwnHouse = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransOwnHouse");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave") == "") {
                        AdvanceData.TransLeave = "0";
                    }
                    else {
                        AdvanceData.TransLeave = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave");
                    }

                    // AdvanceData.TransJoinDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate");
                    // AdvanceData.TransJoinLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinLoc");
                    // AdvanceData.TransQuarter = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter");
                    // AdvanceData.TransQuarterLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarterLoc");
                    // AdvanceData.TransOwnHouse = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransOwnHouse");
                    // AdvanceData.TransLeave = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave");


                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt") == "") {
                        AdvanceData.SanctionedTotalAmt = "0";
                    }
                    else {
                        AdvanceData.SanctionedTotalAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                    }
                    // AdvanceData.SanctionedTotalAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                    //AdvanceData.SanctionedTotalAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                    // for (var i = 0; i < AdvanceData.TourExpense.results.length; i++) {
                    //     if (AdvanceData.TourExpense.results[i].SanctionedTotalAmt == undefined || AdvanceData.TourExpense.results[i].SanctionedTotalAmt == "") {
                    //         AdvanceData.TourExpense.results[i].SanctionedTotalAmt = "0.00";
                    //     }
                    // }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == "" || this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == undefined) {
                        AdvanceData.SanctionedAdvncAmt = "0.00";
                    }
                    else {
                        AdvanceData.SanctionedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt");
                    }
                    // AdvanceData.SanctionedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt") == "" || this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt") == undefined) {
                        AdvanceData.PayRecoverAmt = "0.00";
                    }
                    else {
                        AdvanceData.PayRecoverAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt");
                    }
                    // AdvanceData.PayRecoverAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt");

                    AdvanceData.Edited = false;

                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid") == undefined) {
                        AdvanceData.DepReqid = "";
                    } else {
                        AdvanceData.DepReqid = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate") == undefined) {
                        AdvanceData.DepStartDate = null;
                    } else {
                        AdvanceData.DepStartDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate") == undefined) {
                        AdvanceData.DepEndDate = null;
                    } else {
                        AdvanceData.DepEndDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate");
                    }

                    AdvanceData.Attachments = AdvanceDetailsMDL.oData.Attachments;

                    //Attachment
                    var oUploadCollection = this.getView().byId("UploadCollection2"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength > 0) {
                        var oModelData = AdvanceDetailsMDL.oData.Attachments.results;
                        var aFinalAttachArray = [];
                        for (var i = 0; i < oModelData.length; i++) {
                            var aAttachObj = {
                                Pernr: AdvanceData.Pernr,
                                Reqid: AdvanceData.Reqid,
                                FileName: oModelData[i].FileName,
                                MimeType: oModelData[i].MimeType,
                                Value: oModelData[i].Value
                            };
                            aFinalAttachArray.push(aAttachObj);
                        }
                        AdvanceData.Attachments = aFinalAttachArray;
                    }

                    // var oUploadCollection = sap.ui.core.Fragment.byId("Attachment", "UploadCollection"),
                    //     AttLength = oUploadCollection.getItems().length;
                    // if (AttLength > 0) {
                    //     var oModel = this.getView().getModel("ProjectData");
                    //     var oModelData = oModel.getData();
                    //     var aFinalAttachArray = [];
                    //     var aAttachObj = {
                    //         Pernr: sPernr,
                    //         Reqid: sReqId,
                    //         FileName: oModelData.Attachment[0].FileName,
                    //         MimeType: oModelData.Attachment[0].MimeType,
                    //         Value: oModelData.Attachment[0].Value
                    //     };
                    //     aFinalAttachArray.push(aAttachObj);

                    //     AdvanceData.TourExpense[0].Attachment = aFinalAttachArray;
                    // }



                    // //Attachment
                    // var oUploadCollection = this.getView().byId("UploadCollection"),
                    //     AttLength = oUploadCollection.getItems().length;
                    // if (AttLength > 0) {
                    //     var oModel = this.getView().getModel("ProjectData");
                    //     var oModelData = oModel.getData();
                    //     var aFinalAttachArray = [];
                    //     var aAttachObj = {
                    //         Pernr: sPernr,
                    //         Reqid: sReqId,
                    //         FileName: oModelData.Attachment[0].FileName,
                    //         MimeType: oModelData.Attachment[0].MimeType,
                    //         Value: oModelData.Attachment[0].Value
                    //     };
                    //     aFinalAttachArray.push(aAttachObj);

                    //     RequestData.Attachment = aFinalAttachArray;
                    // }

                    var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/TourClaimSet", AdvanceData, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });


                } else {
                    return;
                }

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Claim");
                                that.onPressCancel(); //clearing the fields,post submission
                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            },

            onPressEdit: function () {
                this.getView().getModel("oGlobalModel").setProperty("/Editable", true)
                this.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", true);
                this.getView().getModel("oGlobalModel").setProperty("/InVisible", false)

                this._getTourType();
                this._getLocation();
                this._getExpenseType();
                this.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);

                var oTable = this.getView().byId("idAdvanceExpenseTable").getItems();
                for (var i = 0; i < (oTable.length); i++) {
                    var value = oTable[i].getSelected();
                    if (value == false) {
                        for (var j = 0; j < 11; j++) {
                            this.getView().byId("idAdvanceExpenseTable").getItems()[i].getCells()[j].setEnabled(false);
                        }
                    }
                }
            },

            // Update 
            onPressUpdate: function () {

                // validate Create Request form
                // if (this.validateAllFormFields()) {

                if (this.onCreateReqValidate()) {

                    // that.getView().getModel("oGlobalModel").setProperty("/UpdateEnable", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/EditEnable", false);

                    var RequestData_Update = {};
                    var results = [];
                    RequestData_Update.TourExpense = {};

                    //Header Data
                    RequestData_Update.Reqid = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Reqid");
                    RequestData_Update.Status = "U";
                    // RequestData_Update.Pernr = sPernr;
                    // RequestData_Update.RequestingPernr = sOthersPernr;
                    RequestData_Update.Pernr = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr");
                    RequestData_Update.LoginPernr = sLoginPernr;
                    RequestData_Update.Kzrea = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == undefined ||
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == null) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/Subty", "");
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                        RequestData_Update.Subty = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }
                    else {
                        RequestData_Update.Subty = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext") == undefined ||
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext") == null) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/Stext", "");
                        RequestData_Update.Stext = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext");
                    }
                    else {
                        RequestData_Update.Stext = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext");
                    }
                    RequestData_Update.StartDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate");
                    RequestData_Update.EndDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate");
                    RequestData_Update.StartTime = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartTime");
                    RequestData_Update.EndTime = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndTime");
                    RequestData_Update.FromLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/FromLocation");
                    // RequestData_Update.OthersFromLoc = this.getView().getModel("RequestDetailsMDL").getProperty("/OthersFromLoc");
                    RequestData_Update.ToLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ToLocation");
                    // RequestData_Update.OthersToLoc = this.getView().getModel("RequestDetailsMDL").getProperty("/OthersToLoc");
                    RequestData_Update.ApproxDistance = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                    RequestData_Update.OfficeResumeDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate");
                    RequestData_Update.ReqComments = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ReqComments");
                    RequestData_Update.TourReqReqid = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid");
                    RequestData_Update.TourClaimAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt") == "") {
                        RequestData_Update.TourClaimAmt = "0";
                    }
                    else {
                        RequestData_Update.TourClaimAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt");
                    }
                    // A

                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate") == "") {
                        RequestData_Update.TransJoinDate = null;
                    }
                    else {
                        RequestData_Update.TransJoinDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinLoc") == undefined) {
                        RequestData_Update.TransJoinLoc = "";
                    }
                    else {
                        RequestData_Update.TransJoinLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinLoc");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter") == "") {
                        RequestData_Update.TransQuarter = null;
                    }
                    else {
                        RequestData_Update.TransQuarter = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarterLoc") == undefined) {
                        RequestData_Update.TransQuarterLoc = "";
                    }
                    else {
                        RequestData_Update.TransQuarterLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarterLoc");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransOwnHouse") == undefined) {
                        RequestData_Update.TransOwnHouse = "";
                    }
                    else {
                        RequestData_Update.TransOwnHouse = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransOwnHouse");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave") == "") {
                        RequestData_Update.TransLeave = "0";
                    }
                    else {
                        RequestData_Update.TransLeave = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave");
                    }

                    // RequestData_Update.TransJoinDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate");
                    // RequestData_Update.TransQuarter = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarter");
                    // RequestData_Update.TransOwnHouse = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransOwnHouse");
                    // RequestData_Update.TransLeave = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransLeave");
                    // RequestData_Update.OthersFromLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersFromLoc");
                    // RequestData_Update.OthersToLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersToLoc");
                    // RequestData_Update.TransQuarterLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransQuarterLoc");
                    // RequestData_Update.TransJoinLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinLoc");


                    RequestData_Update.SanctionedTotalAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                    // RequestData_Update.SanctionedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt");
                    // RequestData_Update.PayRecoverAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == "" || this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == undefined) {
                        RequestData_Update.SanctionedAdvncAmt = "0.00";
                    }
                    else {
                        RequestData_Update.SanctionedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt") == "" || this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt") == undefined) {
                        RequestData_Update.PayRecoverAmt = "0.00";
                    }
                    else {
                        RequestData_Update.PayRecoverAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt");
                    }

                    RequestData_Update.Edited = true;

                    // RequestData_Update.TourExpense.results = this.getView().getModel("ExpenseMDL").getData();
                    RequestData_Update.TourExpense = this.getView().getModel("ExpenseMDL").getData();

                    RequestData_Update.TourExpense = this.getView().getModel("ExpenseMDL").getData();
                    for (var i = 0; i < RequestData_Update.TourExpense.length; i++) {
                        if (RequestData_Update.TourExpense[i].EligibilityAmt == undefined || RequestData_Update.TourExpense[i].EligibilityAmt == "") {
                            RequestData_Update.TourExpense[i].EligibilityAmt = "0";
                        }
                        if (RequestData_Update.TourExpense[i].StartDate == undefined || RequestData_Update.TourExpense[i].StartDate == "") {
                            RequestData_Update.TourExpense[i].StartDate = null;
                        }
                        if (RequestData_Update.TourExpense[i].EndDate == undefined || RequestData_Update.TourExpense[i].EndDate == "") {
                            RequestData_Update.TourExpense[i].EndDate = null;
                        }
                        if (RequestData_Update.TourExpense[i].StartTime == undefined || RequestData_Update.TourExpense[i].StartTime == "") {
                            RequestData_Update.TourExpense[i].StartTime = null;
                        }
                        if (RequestData_Update.TourExpense[i].EndTime == undefined || RequestData_Update.TourExpense[i].EndTime == "") {
                            RequestData_Update.TourExpense[i].EndTime = null;
                        }
                        if (RequestData_Update.TourExpense[i].ApproxDistance == undefined || RequestData_Update.TourExpense[i].ApproxDistance == "") {
                            RequestData_Update.TourExpense[i].ApproxDistance = "0";
                        }
                        if (RequestData_Update.TourExpense[i].EstAdvanceAmt == undefined || RequestData_Update.TourExpense[i].EstAdvanceAmt == "") {
                            RequestData_Update.TourExpense[i].EstAdvanceAmt = "0";
                        }
                        if (RequestData_Update.TourExpense[i].SanctionedAmt == undefined || RequestData_Update.TourExpense[i].SanctionedAmt == "") {
                            RequestData_Update.TourExpense[i].SanctionedAmt = "0";
                        }

                    }

                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid") == undefined) {
                        RequestData_Update.DepReqid = "";
                    } else {
                        RequestData_Update.DepReqid = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate") == undefined) {
                        RequestData_Update.DepStartDate = null;
                    } else {
                        RequestData_Update.DepStartDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate") == undefined) {
                        RequestData_Update.DepEndDate = null;
                    } else {
                        RequestData_Update.DepEndDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate");
                    }

                    // RequestData_Update.Attachments = AdvanceDetailsMDL.oData.Attachments;

                    // Attachment
                    var oUploadCollection = this.getView().byId("UploadCollection2"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength > 0) {
                        var oModelData = AdvanceDetailsMDL.oData.Attachments.results;
                        var aFinalAttachArray = [];
                        for (var i = 0; i < oModelData.length; i++) {
                            var aAttachObj = {
                                Pernr: RequestData_Update.Pernr,
                                Reqid: RequestData_Update.Reqid,
                                FileName: oModelData[i].FileName,
                                MimeType: oModelData[i].MimeType,
                                Value: oModelData[i].Value
                            };
                            aFinalAttachArray.push(aAttachObj);
                        }
                        RequestData_Update.Attachments = aFinalAttachArray;
                    }

                    var oBackEndModel = this.getOwnerComponent().getModel("ClaimOdata");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/TourClaimSet", RequestData_Update, {
                        success: jQuery.proxy(this._fupdateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                } else {
                    return;
                }

            },

            _fupdateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/UpdateEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + oData.Reqid + " updated and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Claim");
                                that.onPressCancel(); //clearing the fields,post submission

                            }
                        }
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            },

            //cancel button
            onPressCancel: function () {
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/Retxt", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourReqReqid", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartTime", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndTime", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", null);
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", null);
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/FromLocation", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ToLocation", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistance", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/OfficeResumeDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ReqComments", "");

                this.getView().getModel("ExpenseMDL").setProperty("/Sptxt", "");
                this.getView().getModel("ExpenseMDL").setProperty("/StartDate", "");
                this.getView().getModel("ExpenseMDL").setProperty("/EndDate", "");
                this.getView().getModel("ExpenseMDL").setProperty("/StartTime", "");
                this.getView().getModel("ExpenseMDL").setProperty("/EndTime", "");
                this.getView().getModel("ExpenseMDL").setProperty("/FromLocation", "");
                this.getView().getModel("ExpenseMDL").setProperty("/ToLocation", "");
                this.getView().getModel("ExpenseMDL").setProperty("/ApproxDistance", "");
                this.getView().getModel("ExpenseMDL").setProperty("/EstAdvanceAmt", "");
                this.getView().getModel("ExpenseMDL").setProperty("/ReqComments", "");

                var oUploadCollection = this.getView().byId("UploadCollection");
                if (oUploadCollection != undefined) {
                    oUploadCollection.removeAllItems();
                }
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachment = [];
                this.getOwnerComponent().getRouter().navTo("Claim");
            },

            onPressRefresh: function () {
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourReqReqid", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartTime", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndTime", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", null);
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", null);
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/FromLocation", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ToLocation", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistance", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/OfficeResumeDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ReqComments", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedAdvncAmt", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/PayRecoverAmt", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransJoinDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransJoinLoc", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransQuarter", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransQuarterLoc", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransOwnHouse", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TransLeave", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");

            },

            validateTransQuartr: function (oEvent) {
                var ipValue, fValue = oEvent.getParameters().value;
                ipValue = fValue.substr(fValue.length - 1);
                if (/^[a-zA-Z]*$/.test(ipValue) === false) {
                    oEvent.getSource().setValueState(sap.ui.core.ValueState.Error);
                    MessageToast.show("Only alphabets are allowed.");

                    oEvent.getSource().setValue(fValue.substr(0, fValue.length - 1));
                } else {
                    oEvent.getSource().setValueState(sap.ui.core.ValueState.None);
                }
            },

            fnReset: function () {
                this.getView().byId("idLblTourTyp").setRequired(false);
                this.getView().byId("idCombTourTyp").setRequired(false);
                this.getView().byId("idLblReqDtTmFrom").setRequired(false);
                this.getView().byId("idDPReqDtTmFrom").setRequired(false);
                this.getView().byId("idLblReqDtTmTo").setRequired(false);
                this.getView().byId("idDPReqDtTmTo").setRequired(false);
                this.getView().byId("idLblLocationFrom").setRequired(false);
                this.getView().byId("idCombLoctaionFrom").setRequired(false);
                this.getView().byId("idLblLocationTo").setRequired(false);
                this.getView().byId("idCombLoctaionTo").setRequired(false);
                this.getView().byId("idLblAppDis").setRequired(false);
                this.getView().byId("idInpAppDis").setRequired(false);
                this.getView().byId("idLblTotSanAmt").setRequired(false);
                this.getView().byId("idInpTotSanAmt").setRequired(false);
                this.getView().byId("idLblSanAdAmt").setRequired(false);
                this.getView().byId("idInpSanAdAmt").setRequired(false);
                this.getView().byId("idLblRecAmt").setRequired(false);
                this.getView().byId("idInpRecAmt").setRequired(false);
                this.getView().byId("idLblOfficeRD").setRequired(false);
                this.getView().byId("idDPOfficeRD").setRequired(false);
                this.getView().byId("idLblOthersLF").setRequired(false);
                this.getView().byId("idCombOthersLF").setRequired(false);
                this.getView().byId("idLblOthersLT").setRequired(false);
                this.getView().byId("idCombOthersLT").setRequired(false);
                this.getView().byId("idLblTransJD").setRequired(false);
                this.getView().byId("idDPTransJD").setRequired(false);
                this.getView().byId("idLblTransJL").setRequired(false);
                this.getView().byId("idCombTransJL").setRequired(false);
                this.getView().byId("idLblTransQ").setRequired(false);
                this.getView().byId("idDPTransQ").setRequired(false);
                this.getView().byId("idLblTransQL").setRequired(false);
                this.getView().byId("idCombTransQL").setRequired(false);
                this.getView().byId("idLblTransOH").setRequired(false);
                this.getView().byId("idInpTransOH").setRequired(false);
                this.getView().byId("idLblRelLeave").setRequired(false);
                this.getView().byId("idInpRelLeave").setRequired(false);



                // this.getView().byId("idCombTourTyp").setValueState("None");

                // this.getView().byId("idDPReqDtTmFrom").setValueState("None");

                // this.getView().byId("idDPReqDtTmTo").setValueState("None");

                // this.getView().byId("idCombLoctaionFrom").setValueState("None");

                // this.getView().byId("idCombLoctaionTo").setValueState("None");

                // this.getView().byId("idInpAppDis").setValueState("None");

                // this.getView().byId("idInpTotSanAmt").setValueState("None");

                // this.getView().byId("idInpSanAdAmt").setValueState("None");

                // this.getView().byId("idInpRecAmt").setValueState("None");

                // this.getView().byId("idDPOfficeRD").setValueState("None");

                // this.getView().byId("idCombOthersLF").setValueState("None");


                // this.getView().byId("idCombOthersLT").setValueState("None");

                // this.getView().byId("idDPTransJD").setValueState("None");

                // this.getView().byId("idCombTransJL").setValueState("None");

                // this.getView().byId("idDPTransQ").setValueState("None");



                // this.getView().byId("idCombTransQL").setValueState("None");

                // this.getView().byId("idInpTransOH").setValueState("None");


                // this.getView().byId("idInpRelLeave").setValueState("None");


            },
            onPressInfo: function () {

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                if (Kzrea != undefined) {

                    if (!this._idOpenDialogNotification) {
                        this._idOpenDialogNotification = sap.ui.xmlfragment("Notification",
                            "ztramreq.Fragment.Notification", this);
                        this.getView().addDependent(this._idOpenDialogNotification);
                    }

                    // var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";


                    // this._idOpenDialogNotification.setModel(this.oValueHelpModel);
                    // sap.ui.core.Fragment.byId("Notification", "idtable").bindItems({
                    //     path: '/ZTV_GW_TRAVEL_ADVANCE_SRV',
                    //     template: sap.ui.core.Fragment.byId("Notification", "template").clone(),
                    //     filters: aFilters,
                    //     templateShareable: false

                    // });
                    this._idOpenDialogNotification.open();

                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == undefined) {
                        SubType = "";
                    } else {
                        SubType = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }

                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sPernr));
                    aFilters.push(new sap.ui.model.Filter("DeptValue3", sap.ui.model.FilterOperator.EQ, "REQ"));
                    aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));
                    aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, SubType));
                    aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Notification"));

                    var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
                    sap.ui.core.BusyIndicator.show();

                    // Displaying Header details
                    oBackEndModel.read("/ValuehelpSet()", {
                        filters: aFilters,
                        success: (that._fGetAdvanceInfoSuccess),
                        error: (that._fBackEndInvocationError)
                    });


                } else {
                    MessageToast.show("Please select Tour Type");
                }

            },
            _fGetAdvanceInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("NotificationMDL").setData(oData.results);
                that.getView().getModel("NotificationMDL").updateBindings();
            },
            OnPressCancelInfo: function () {
                this._idOpenDialogNotification.close();
            },
        });
    });
