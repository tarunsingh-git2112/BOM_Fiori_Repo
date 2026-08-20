sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztramreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/NumberFormat",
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

        var that, edit, RefReqid, sPernr, sReqId, sOthersPernr, sLoginPernr, LocationFrom, LocationFrom1, LocationTo, LocationTo1, AdvanceHeaderMDL, LocationMDL, TourTypeMDL, ExpenseTypeMDL, ExpenseMDL, AdvanceDetailsMDL, RequestIDMDL, oServiceModel, oModel, excelContent, oModelData, SubTourTypeMDL, TourType, DeputationDetailsMDL, sValidateKeyFields;

        return BaseController.extend("ztramreq.controller.AdvanceRequest", {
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
                this.getOwnerComponent().getRouter().getRoute('AdvanceRequest').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("Advance");
            },
            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },


            _onObjectMatched: function (oEvent) {
                that = this;

                ["idTourType", "idSubTourType", "idReqId", "idExpenseType"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                AdvanceHeaderMDL = new JSONModel([]);
                this.getView().setModel(AdvanceHeaderMDL, "AdvanceHeaderMDL");

                LocationMDL = new JSONModel([]);
                this.getView().setModel(LocationMDL, "LocationMDL");

                TourTypeMDL = new JSONModel([]);
                this.getView().setModel(TourTypeMDL, "TourTypeMDL");

                SubTourTypeMDL = new JSONModel([]);
                this.getView().setModel(SubTourTypeMDL, "SubTourTypeMDL");

                DeputationDetailsMDL = new JSONModel([]);
                this.getView().setModel(DeputationDetailsMDL, "DeputationDetailsMDL");

                ExpenseTypeMDL = new JSONModel([]);
                this.getView().setModel(ExpenseTypeMDL, "ExpenseTypeMDL");

                ExpenseMDL = new JSONModel([]);
                ExpenseMDL.setData([{
                    "Sptxt": "",
                    "StartDate": "",
                    "EndDate": "",
                    "StartTime": "",
                    "EndTime": "",
                    "FromLocation": "",
                    "ToLocation": "",
                    "ApproxDistance": "",
                    "EstAdvanceAmt": "",
                    "ReqComments": "",
                    "Attachments": []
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

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                sPernr = oEvent.getParameter('arguments').objectId;
                sLoginPernr = oEvent.getParameter('arguments').lpf;

                // sPernr = "";
                sOthersPernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='" + sOthersPernr + "')", {

                    success: (that._fGetAdvanceHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", "");

                var oTable = this.getView().byId("idAdvanceExpenseTable");
                var rowSet = oTable.getItems();
                rowSet[0].setSelected(true);

                this.getView().byId("idSubTourTypeText").setVisible(false);
                this.getView().byId("idSubTourType").setVisible(false);

                //Set MinDate for StartDate to 6 months from today
                var subMonths = -6;
                var minStartDate = new Date();
                var d = minStartDate.getDate();
                minStartDate.setMonth(minStartDate.getMonth() + subMonths);
                if (minStartDate.getDate() != d) {
                    minStartDate.setDate(0);
                }


                this.getView().getModel("oGlobalModel").setProperty("/minStartDate", minStartDate);
                this.getView().getModel("oGlobalModel").setProperty("/OkEnable", false);
                this.getView().byId("idExitFull").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", false);

                var reqid = this.getView().getModel("oGlobalModel").getProperty("/Reqid");
                edit = this.getView().getModel("oGlobalModel").getProperty("/Editable");
                if (reqid !== "" && edit === false) {
                    var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/TourAdvanceSet(Reqid='" + reqid + "',Pernr='" + sPernr + "')", {
                        urlParameters: {
                            "$expand": "TourExpenses/Attachments,Attachments"
                        },
                        success: (that._fGetAdvanceDetailsSuccess),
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

            },

            _fGetAdvanceDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceDetailsMDL").setData(oData);

                that.getView().getModel("ExpenseMDL").setData(oData.TourExpenses.results);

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

                var reqid = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Reqid");
                var editcount = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Edited");
                if (reqid !== "" && editcount === false) {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", true);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", false);
                }
                else {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/UpdateVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/SubmitVisible", true);
                }

                if (oData.StatusText == "Sanctioned") {
                    that.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                }

                that.getView().getModel("oGlobalModel").setProperty("/minExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                that.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

                // that.onChangeStartDate();
                // that.onChangeEndDate();
                // that.onChangeExpenseStartDate();
                // that.onChangeExpenseEndDate();

            },

            _getTourType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Tour"));

                oBackEndModel.read("/ValueHelpSet()", {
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
                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Location"));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetLocationSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLocationSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LocationMDL").setData(oData.results);
            },

            onChnageTourType: function () {
                TourType = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                if (TourType == "A" || TourType == "E") {
                    this.getView().byId("idSubTourTypeText").setVisible(true);
                    this.getView().byId("idSubTourType").setVisible(true);
                    that._getSubTourType();
                }
                else {
                    this.getView().byId("idSubTourTypeText").setVisible(false);
                    this.getView().byId("idSubTourType").setVisible(false);
                }

                if (TourType == "D") {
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

                that.onPressRefresh();

                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    for (var i = 0; i < table.length; i++) {
                        table[i].Sptxt = "";
                        table[i].StartDate = "";
                        table[i].EndDate = "";
                        table[i].StartTime = "";
                        table[i].EndTime = "";
                        table[i].FromLocation = "";
                        table[i].ToLocation = "";
                        table[i].ApproxDistance = "";
                        table[i].EstAdvanceAmt = "";
                        table[i].ReqComments = "";
                        table[i].Attachments = [];
                    }
                    ExpenseMDL.refresh();
                }

                // var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                // table.Sptxt = "";
                // table.StartDate = "";
                // table.StartTime = "";
                // table.EndTime = "";
                // table.FromLocation = "";
                // table.ToLocation = "";
                // table.ApproxDistance = "";
                // table.EstAdvanceAmt = "";
                // table.ReqComments = "";
                // table.Attachments = [];

                that._getRequestID();
                that._getExpenseType();
            },

            _getSubTourType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "SubType"));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValueHelpSet()", {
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
                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "RequestID"));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValueHelpSet()", {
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

            onChangeReqid: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                RefReqid = that.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid");

                oBackEndModel.read("/TourRequestSet(Reqid='" + RefReqid + "',Pernr='" + sPernr + "')", {
                    success: (that._fGetRefRequestDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetRefRequestDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceDetailsMDL").setData(oData);
                that.getView().getModel("AdvanceDetailsMDL").setProperty("/TourReqReqid", RefReqid);

                that.getView().getModel("oGlobalModel").setProperty("/minExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpStartDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                that.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));
                that.getView().getModel("oGlobalModel").setProperty("/maxExpEndDate", that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));

                delete AdvanceDetailsMDL.oData.Attachment;
                var Attachments = {
                    results: []
                };
                AdvanceDetailsMDL.oData.Attachments = Attachments;
                AdvanceDetailsMDL.refresh();
                // that.onChangeStartDate();
                // that.onChangeEndDate();
                // that.onChangeExpenseStartDate();
                // that.onChangeExpenseEndDate();
            },

            _getExpenseType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Expense"));
                aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));

                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetExpenseTypeSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetExpenseTypeSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ExpenseTypeMDL").setData(oData.results);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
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

                this.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"));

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

                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate") > this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate = "";
                //     ExpenseMDL.refresh();
                // }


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

                if (TourType == "D") {
                    this.getDeputation();
                }

                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") < this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate = "";
                //     ExpenseMDL.refresh();
                // }

                // if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate") < this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate = "";
                //     ExpenseMDL.refresh();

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
                LocationFrom = this.getView().byId("idFromLocation").getValue();
                LocationFrom1 = LocationFrom.toUpperCase();
                this.getView().byId("idFromLocation").setValue(LocationFrom1);
            },

            onChangeLocationTo: function () {
                LocationTo = this.getView().byId("idToLocation").getValue();
                LocationTo1 = LocationTo.toUpperCase();
                this.getView().byId("idToLocation").setValue(LocationTo1);
            },

            onChangeDist: function (oEvt) {
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ApprxDist = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                if (regex.test(this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance")) &&
                    (ApprxDist && Number(ApprxDist) > 0)) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistance", parseFloat(ApprxDist).toFixed(2));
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

            onPressAdd: function (oEvent) {
                var table = this.getView().byId("idAdvanceExpenseTable").getModel("ExpenseMDL").getData();
                if (table.length > 0) {
                    sValidateKeyFields = [];
                    for (var i = 0; i < table.length; i++) {
                        if ((table[i].Sptxt == "") || (table[i].StartDate == "") || (table[i].EndDate == "") || (table[i].StartTime == "") || (table[i].EndTime == "") ||
                            (table[i].FromLocation == "") || (table[i].ToLocation == "") || (table[i].ApproxDistance == "") || (table[i].EstAdvanceAmt == "")) {
                            var msg = "Please Enter all the fields in the Selected Row before adding a New Row";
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
                        "ApproxDistance": "",
                        "EstAdvanceAmt": "",
                        "ReqComments": "",
                        "Attachments": [],
                    });
                    this.getView().getModel("ExpenseMDL").setData(Model);

                    var oTable = this.getView().byId("idAdvanceExpenseTable").getItems();
                    var value = table.length;
                    oTable[value - 1].setSelected(true);

                    for (var i = 0; i < (oTable.length - 1); i++) {
                        for (var j = 0; j < 11; j++) {
                            this.getView().byId("idAdvanceExpenseTable").getItems()[i].getCells()[j].setEnabled(false);
                        }
                    }

                    // var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                    // oTable[Number(table) + 1].setSelected(true);
                    // var oTable = this.getView().byId("idAdvanceExpenseTable");
                    // var rowSet = oTable.getItems();
                    // for (var i = 0; i < rowSet.length; i++) {
                    //     rowSet[i].setSelected(true);
                    // }
                }

            },

            onAdvanceExpenseChange: function (oEvent) {
                var Path = oEvent.getParameters("listItem").listItem.getBindingContext("ExpenseMDL").getPath().split("/")[1];
                // var Path = oEvent.getParameters("selectedItem").listItem.getBindingContext("ExpenseMDL").getObject().getPath();
                for (var j = 0; j < 11; j++) {
                    this.getView().byId("idAdvanceExpenseTable").getItems()[Number(Path)].getCells()[j].setEnabled(true);
                }
                var oTable = this.getView().byId("idAdvanceExpenseTable").getItems();
                for (var i = 0; i < (oTable.length); i++) {
                    var value = oTable[i].getSelected();
                    if (value == false) {
                        for (var j = 0; j < 11; j++) {
                            that.getView().byId("idAdvanceExpenseTable").getItems()[i].getCells()[j].setEnabled(false);
                        }
                    }
                }

            },

            onPressDelete: function (oEvent) {
                var selectedItem = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var oModel = this.getView().getModel("ExpenseMDL");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("ExpenseMDL").setData(oData);
                that.getTotEstAdvAmt();
            },

            onChangeExpenseStartDate: function (oEvent) {
                var Path = Number(oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1]);
                if ((that.getView().getModel("ExpenseMDL").getData()[Path].StartDate) > (that.getView().getModel("ExpenseMDL").getData()[Path].EndDate)) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].EndDate = "";
                }

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].StartDate) > (that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"))) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].StartDate = "";
                }

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].StartDate) < (that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate"))) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].StartDate = "";
                }

                that.getView().getModel("oGlobalModel").setProperty("/minExpEndDate", that.getView().getModel("ExpenseMDL").getData()[Path].StartDate);

                // if (this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().StartDate > this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate = "";
                //     ExpenseMDL.refresh();
                // }
                ExpenseMDL.refresh();
            },

            onChangeExpenseEndDate: function (oEvent) {
                var Path = Number(oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1]);
                if ((that.getView().getModel("ExpenseMDL").getData()[Path].EndDate) < that.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate")) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].EndDate = "";
                }

                if ((that.getView().getModel("ExpenseMDL").getData()[Path].EndDate) > that.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate")) {
                    that.getView().getModel("ExpenseMDL").getData()[Path].EndDate = "";
                }

                // if (this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate < this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate")) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate = "";
                //     ExpenseMDL.refresh();
                // }

                // if (this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate > this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate")) {
                //     this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().EndDate = "";
                //     ExpenseMDL.refresh();
                // }
                // this.getView().getModel("AdvanceDetailsMDL").setProperty("/minOffResumeDate", this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate"));
                ExpenseMDL.refresh();
            },

            onChangeExpenseLocationFrom: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                LocationFrom = that.getView().getModel("ExpenseMDL").getData()[Path].FromLocation;
                LocationFrom1 = LocationFrom.toUpperCase();
                that.getView().getModel("ExpenseMDL").getData()[Path].FromLocation = LocationFrom1;
                ExpenseMDL.refresh();
            },

            onChangeExpenseLocationTo: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                LocationTo = that.getView().getModel("ExpenseMDL").getData()[Path].ToLocation;
                LocationTo1 = LocationTo.toUpperCase();
                that.getView().getModel("ExpenseMDL").getData()[Path].ToLocation = LocationTo1;
                ExpenseMDL.refresh();
            },

            onChangeExpenseDist: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ExpApprxDist = that.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance;
                if (regex.test(that.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance) &&
                    (ExpApprxDist && Number(ExpApprxDist) > 0)) {
                    this.getView().getModel("ExpenseMDL").setProperty("/ApproxDistanceVs", "None");
                    this.getView().getModel("ExpenseMDL").getData()[Path].ApproxDistance = parseFloat(ExpApprxDist).toFixed(2);
                    ExpenseMDL.refresh();
                } else {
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
            },

            onChangeEstAdvAmt: function (oEvt) {
                var Path = oEvt.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ExpEstAdvAmt = that.getView().getModel("ExpenseMDL").getData()[Path].EstAdvanceAmt;
                if (regex.test(that.getView().getModel("ExpenseMDL").getData()[Path].EstAdvanceAmt) &&
                    (ExpEstAdvAmt && Number(ExpEstAdvAmt) > 0)) {
                    this.getView().getModel("ExpenseMDL").setProperty("/EstAdvanceAmtVs", "None");
                    this.getView().getModel("ExpenseMDL").getData()[Path].EstAdvanceAmt = parseFloat(ExpEstAdvAmt).toFixed(2);
                    ExpenseMDL.refresh();
                    that.getTotEstAdvAmt();
                } else {
                    this.getView().getModel("ExpenseMDL").setProperty("/EstAdvanceAmtVs", "Error");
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
            },

            getTotEstAdvAmt: function () {
                var oTable = this.getView().getModel("ExpenseMDL");
                var rowSet = oTable.getData();
                var totamt = 0;
                if (rowSet.length > 0) {
                    for (var i = 0; i < rowSet.length; i++) {
                        totamt = totamt + Number(rowSet[i].EstAdvanceAmt);
                    }
                    var Advamt = totamt.toString();
                    // this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", Advamt);
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", parseFloat(Advamt).toFixed(2));
                }
                else {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", "");
                }
            },

            onPressUpload: function (oEvent) {
                var Path = oEvent.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];

                if (that.getView().getModel("ExpenseMDL").getData()[Path].Attachments.length == 0) {
                    that.getView().getModel("ProjectData").setData([]);
                } else if (that.getView().getModel("ExpenseMDL").getData()[Path].Attachments.length == 1) {
                    that.getView().getModel("ProjectData").setData(that.getView().getModel("ExpenseMDL").getData()[Path].Attachments);
                }
                else if (that.getView().getModel("ExpenseMDL").getData()[Path].Attachments.results.length == 1) {
                    that.getView().getModel("ProjectData").setData(that.getView().getModel("ExpenseMDL").getData()[Path].Attachments.results);
                }
                else {
                    that.getView().getModel("ProjectData").setData([]);
                    // that.getView().getModel("oGlobalModel").setProperty("/OkEnable", true);
                }

                that.getView().getModel("ProjectData").updateBindings();
                that.getView().getModel("oGlobalModel").setProperty("/OkEnable", false);
                // }

                if (!this._idOpenDialogAttachment) {
                    this._idOpenDialogAttachment = sap.ui.xmlfragment("AdvanceAttachment",
                        "ztravelreq.Fragment.AdvanceAttachment", this);
                    this.getView().addDependent(this._idOpenDialogAttachment);
                }
                // this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                // this.table = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                this._idOpenDialogAttachment.open();

            },

            //Event triggered on Attachment Dialog OK button is triggered
            onPressOKAttachment: function (oEvent) {
                var oUploadCollection = sap.ui.core.Fragment.byId("AdvanceAttachment", "UploadCollection"),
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
                        var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                        // var results = [];
                        //table.Attachment = results;
                        //table.Attachment.results = aFinalAttachArray;
                        // table.Attachment = aFinalAttachArray;
                        // this.table.Attachment = aAttachObj;
                        table.Attachments = aFinalAttachArray;
                        // this.table.Attachments = aFinalAttachArray;
                    }
                    else if (oModelData.Attachments.length == 1) {

                        var aFinalAttachArray = [];
                        var aAttachObj = {
                            Pernr: sPernr,
                            Reqid: "",
                            FileName: oModelData.Attachments[0].FileName,
                            MimeType: oModelData.Attachments[0].MimeType,
                            Value: oModelData.Attachments[0].Value
                        };
                        aFinalAttachArray.push(aAttachObj);

                        var table = this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                        table.Attachments = aFinalAttachArray;

                        // this.table.Attachments = aFinalAttachArray;
                    }
                    // var model = this.getView().getModel("ExpenseMDL").getData();
                    // for (var i = 0; i < model.length; i++) {
                    //     if (model[i].Attachments.length > 0) {
                    //         model[i + 1].Attachments = aFinalAttachArray;
                    //     }
                    //     else {
                    //         model[i].Attachments = aFinalAttachArray;
                    //     }
                    // }
                    // this.path = oEvent.getSource().getBindingContext("ProjectData").getData().getPath();
                    // this.getView().getModel("AttachModel").setProperty(this.path + "/FileName", oModelData.Attachments[0].FileName);
                    //    var Filename =  this.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject().Attachments[0].FileName;
                    //    this.getView().getModel("AdvanceDetailsMDL").setProperty("/Filename", Filename);

                }

                this._idOpenDialogAttachment.close();
                oUploadCollection.removeAllItems();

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
                MessageToast.show("Maximum characters of length 50 is allowed for file name!");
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
                        oModelData.Attachments = []; // not allowing multiple file upload
                        oModelData.Attachments.push(xfdata);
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
            //     if (oModelData.Attachments.length > 0) {
            //         for (var i = 0; i < oModelData.Attachments.length; i++) {
            //             var attachFound = false;
            //             var oModelData_fileName = oModelData.Attachments[i].FileContent.name;
            //             for (var j = 0; j < UI_items.length; j++) {
            //                 if (oModelData.Attachments[i].FileContent.name == UI_items[j].getFileName()) {
            //                     attachFound = true;
            //                 }
            //             }
            //             if (attachFound == false) {
            //                 oModelData.Attachments.splice(i, 1);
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
            //     var iLength = oModelData.Attachments.length;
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
            //         // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
            //         var oPf_No = this.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
            //         this.slug = oPf_No + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name + "|" + "TourRequest";
            //         var e = {
            //             "x-csrf-token": this.token,
            //             slug: this.slug
            //         };
            //         // sap.ui.core.BusyIndicator.show(0);
            //         jQuery.ajax({
            //             type: "POST",
            //             url: oServiceModel.sServiceUrl + "/AttachmentSet",
            //             headers: e,
            //             cache: false,
            //             contentType: false,
            //             processData: false,
            //             data: oModelData.Attachments[k].FileContent,
            //             async: true,
            //             success: function (e) {
            //                 p++;
            //                 if (iLength === p) {
            //                     // sap.ui.core.BusyIndicator.hide();
            //                     oModelData.Attachments = [];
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

                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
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

                if (TourType == "A" || TourType == "E") {
                    arr = [
                        "idTourType",
                        "idDateFrom",
                        "idDateTo",
                        "idFromLocation",
                        "idToLocation",
                        "idApprxDist",
                        "idOfficeResumeDate",
                        "idSubTourType",
                    ];
                } else {
                    arr = [
                        "idTourType",
                        "idDateFrom",
                        "idDateTo",
                        "idFromLocation",
                        "idToLocation",
                        "idApprxDist",
                        "idOfficeResumeDate",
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
                            case 'idTourType':
                                label = 'Tour Type'
                                break;
                            case 'idDateFrom':
                                label = 'Form Date'
                                break;
                            case 'idDateTo':
                                label = 'To Date'
                                break;
                            case 'idFromLocation':
                                label = 'From Location'
                                break;
                            case 'idFromOtherLocation':
                                label = 'From Other Location'
                                break;
                            case 'idToLocation':
                                label = 'To Location'
                                break;
                            case 'idApprxDist':
                                label = 'Approximate Distance'
                                break;
                            case 'idOfficeResumeDate':
                                label = 'Office Resume Date'
                                break;
                            case 'idSubTourType':
                                label = 'Sub Tour type'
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

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid") == "" && this.getView().byId("UploadCollection1").getItems().length == 0) {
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
                        if ((table[i].Sptxt == "") || (table[i].StartDate == "") || (table[i].EndDate == "") || (table[i].StartTime == "") || (table[i].EndTime == "") ||
                            (table[i].FromLocation == "") || (table[i].ToLocation == "") || (table[i].ApproxDistance == "") || (table[i].EstAdvanceAmt == "")) {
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

            // Submit Button
            onPressSubmit: function () {
                // this.onChangeEstAdvAmt();

                // validate Create Request form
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

                    // var results = [];
                    // AdvanceData.TourExpenses = results;
                    //Header Data
                    AdvanceData.Reqid = sReqId;
                    AdvanceData.Status = "S";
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
                    AdvanceData.ToLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ToLocation");
                    // AdvanceData.OthersToLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersToLoc");
                    AdvanceData.ApproxDistance = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                    AdvanceData.OfficeResumeDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate");
                    AdvanceData.ReqComments = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ReqComments");
                    AdvanceData.RequestedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/RequestedAdvncAmt");
                    // AdvanceData.TourExpenses.results = this.getView().getModel("ExpenseMDL").getData();
                    AdvanceData.TourExpenses = this.getView().getModel("ExpenseMDL").getData();
                    AdvanceData.TourReqReqid = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid");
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

                    // AdvanceData.Attachments = AdvanceDetailsMDL.oData.Attachments;

                    //Attachments
                    var oUploadCollection = this.getView().byId("UploadCollection1"),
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

                    // //Attachments
                    // var oUploadCollection = sap.ui.core.Fragment.byId("Attachment", "UploadCollection"),
                    //     AttLength = oUploadCollection.getItems().length;
                    // if (AttLength > 0) {
                    //     var oModel = this.getView().getModel("ProjectData");
                    //     var oModelData = oModel.getData();
                    //     var aFinalAttachArray = [];
                    //     var aAttachObj = {
                    //         Pernr: sPernr,
                    //         Reqid: sReqId,
                    //         FileName: oModelData.Attachments[0].FileName,
                    //         MimeType: oModelData.Attachments[0].MimeType,
                    //         Value: oModelData.Attachments[0].Value
                    //     };
                    //     aFinalAttachArray.push(aAttachObj);

                    //     AdvanceData.TourExpenses[0].Attachment = aFinalAttachArray;
                    // }



                    // //Attachments
                    // var oUploadCollection = this.getView().byId("UploadCollection"),
                    //     AttLength = oUploadCollection.getItems().length;
                    // if (AttLength > 0) {
                    //     var oModel = this.getView().getModel("ProjectData");
                    //     var oModelData = oModel.getData();
                    //     var aFinalAttachArray = [];
                    //     var aAttachObj = {
                    //         Pernr: sPernr,
                    //         Reqid: sReqId,
                    //         FileName: oModelData.Attachments[0].FileName,
                    //         MimeType: oModelData.Attachments[0].MimeType,
                    //         Value: oModelData.Attachments[0].Value
                    //     };
                    //     aFinalAttachArray.push(aAttachObj);

                    //     RequestData.Attachment = aFinalAttachArray;
                    // }

                    var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/TourAdvanceSet", AdvanceData, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });


                }

            },

            _fcreateSuccess: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Advance");
                                that.onPressCancel();
                                //clearing the fields,post submission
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
                if (this.onCreateReqValidate()) {

                    // that.getView().getModel("oGlobalModel").setProperty("/UpdateEnable", false);
                    // that.getView().getModel("oGlobalModel").setProperty("/EditEnable", false);

                    var AdvanceData_Update = {};
                    sReqId = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Reqid");
                    //Header Data
                    AdvanceData_Update.Reqid = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Reqid");
                    AdvanceData_Update.Status = "U";
                    // RequestData.Pernr = sPernr;
                    // RequestData.RequestingPernr = sOthersPernr;
                    AdvanceData_Update.Pernr = this.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                    AdvanceData_Update.LoginPernr = sLoginPernr;
                    AdvanceData_Update.Kzrea = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                    AdvanceData_Update.Retxt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Retxt");
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == undefined ||
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty") == null) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/Subty", "");
                        AdvanceData_Update.Subty = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }
                    else {
                        AdvanceData_Update.Subty = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                    }
                    if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext") == undefined ||
                        this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext") == null) {
                        this.getView().getModel("AdvanceDetailsMDL").setProperty("/Stext", "");
                        AdvanceData_Update.Stext = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext");
                    }
                    else {
                        AdvanceData_Update.Stext = this.getView().getModel("AdvanceDetailsMDL").getProperty("/Stext");
                    }
                    AdvanceData_Update.StartDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartDate");
                    AdvanceData_Update.EndDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndDate");
                    AdvanceData_Update.StartTime = this.getView().getModel("AdvanceDetailsMDL").getProperty("/StartTime");
                    AdvanceData_Update.EndTime = this.getView().getModel("AdvanceDetailsMDL").getProperty("/EndTime");
                    AdvanceData_Update.FromLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/FromLocation");
                    // AdvanceData.OthersFromLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersFromLoc");
                    AdvanceData_Update.ToLocation = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ToLocation");
                    // AdvanceData.OthersToLoc = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OthersToLoc");
                    AdvanceData_Update.ApproxDistance = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                    AdvanceData_Update.OfficeResumeDate = this.getView().getModel("AdvanceDetailsMDL").getProperty("/OfficeResumeDate");
                    AdvanceData_Update.ReqComments = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ReqComments");
                    AdvanceData_Update.RequestedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/RequestedAdvncAmt");
                    // AdvanceData.TourExpenses.results = this.getView().getModel("ExpenseMDL").getData();
                    AdvanceData_Update.TourExpenses = this.getView().getModel("ExpenseMDL").getData();
                    AdvanceData_Update.TourReqReqid = this.getView().getModel("AdvanceDetailsMDL").getProperty("/TourReqReqid");
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid") == undefined) {
                        AdvanceData_Update.DepReqid = "";
                    } else {
                        AdvanceData_Update.DepReqid = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepReqid");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate") == undefined) {
                        AdvanceData_Update.DepStartDate = null;
                    } else {
                        AdvanceData_Update.DepStartDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepStartDate");
                    }
                    if (this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate") == undefined) {
                        AdvanceData_Update.DepEndDate = null;
                    } else {
                        AdvanceData_Update.DepEndDate = this.getView().getModel("DeputationDetailsMDL").getProperty("/DepEndDate");
                    }

                    // AdvanceData_Update.Attachments = AdvanceDetailsMDL.oData.Attachments;

                    //Attachments
                    var oUploadCollection = this.getView().byId("UploadCollection1"),
                        AttLength = oUploadCollection.getItems().length;
                    if (AttLength > 0) {
                        var oModelData = AdvanceDetailsMDL.oData.Attachments.results;
                        var aFinalAttachArray = [];
                        for (var i = 0; i < oModelData.length; i++) {
                            var aAttachObj = {
                                Pernr: AdvanceData_Update.Pernr,
                                Reqid: AdvanceData_Update.Reqid,
                                FileName: oModelData[i].FileName,
                                MimeType: oModelData[i].MimeType,
                                Value: oModelData[i].Value
                            };
                            aFinalAttachArray.push(aAttachObj);
                        }
                        AdvanceData_Update.Attachments = aFinalAttachArray;
                    }

                    var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/TourAdvanceSet", AdvanceData_Update, {
                        success: jQuery.proxy(this._fupdateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });

                }

            },

            _fupdateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/UpdateEnable", true);

                if (response.statusCode == "201") {

                    sap.m.MessageBox.success("Request: " + sReqId + " updated and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("Advance");
                                that.onPressCancel();
                                //clearing the fields,post submission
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
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];
            },

            onPressRefresh: function () {
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/Stext", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/TourReqReqid", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndDate", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepReqid", "");
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepStartDate", null);
                this.getView().getModel("DeputationDetailsMDL").setProperty("/DepEndDate", null);
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/StartTime", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/EndTime", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/FromLocation", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ToLocation", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistance", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/OfficeResumeDate", "");
                this.getView().getModel("AdvanceDetailsMDL").setProperty("/ReqComments", "");

                this.getView().getModel("AdvanceDetailsMDL").setProperty("/RequestedAdvncAmt", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/Sptxt", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/StartDate", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/EndDate", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/StartTime", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/EndTime", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/FromLocation", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/ToLocation", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/ApproxDistance", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/EstAdvanceAmt", "");
                // this.getView().getModel("ExpenseMDL").setProperty("/ReqComments", "");

                // var oUploadCollection = sap.ui.core.Fragment.byId("Attachment", "UploadCollection");
                // // oUploadCollection.removeAllItems();
                // var oModel = this.getView().getModel("ProjectData");
                // var oModelData = oModel.getData();
                // oModelData.Attachments = [];
            }

        });
    });
