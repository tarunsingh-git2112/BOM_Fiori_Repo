sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        var that,
            sPernr,
            sReqId,
            sOthersPernr,
            LocationFrom,
            BankMDL,
            LocationTo,
            AdvanceHeaderMDL,
            ExpenseMDL,
            LocationMDL,
            TourTypeMDL,
            AdvanceDetailsMDL,
            AttachModel,
            oServiceModel,
            oModel,
            excelContent,
            oModelData,
            successMsg,
            actionButtonId,
            otable,
            endDate,
            ExpStDate,
            tourtype,
            NotificationMDL,
            sPernr,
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
            AttachModel,
            oServiceModel,
            oModel,
            excelContent,
            oModelData,
            OtherLocationFrom,
            OtherLocationFrom1,
            OtherLocationTo,
            OtherLocationTo1,
            SubType,
            CBSSummaryMDL;

        var commentsRequired, actionStatus, actionStatusText, commentsTitle;

        return Controller.extend("ztrmgtapp.controller.RequestClaimAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('RequestClaimAppr').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RequestView");
            },

            _onObjectMatched: function (oEvent) {
                that = this;
                //that.fnReset();
                AdvanceHeaderMDL = new JSONModel([]);
                this.getView().setModel(AdvanceHeaderMDL, "AdvanceHeaderMDL");

                LocationMDL = new JSONModel([]);
                this.getView().setModel(LocationMDL, "LocationMDL");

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
                    "OthersFromLoc": "",
                    "OthersToLoc": "",
                    "ApproxDistance": "",
                    "EligibilityAmt": "",
                    "EstAdvanceAmt": "",
                    "SanctionedAmt": "",
                    "ReqComments": "",
                    "SelfBankBooking": "",
                    "Attachment": "",

                }])
                this.getView().setModel(ExpenseMDL, "ExpenseMDL");

                RequestIDMDL = new JSONModel([]);
                this.getView().setModel(RequestIDMDL, "RequestIDMDL");

                AdvanceDetailsMDL = new JSONModel([]);
                this.getView().setModel(AdvanceDetailsMDL, "AdvanceDetailsMDL");

                CBSSummaryMDL = new JSONModel([]);
                this.getView().setModel(CBSSummaryMDL, "CBSSummaryMDL");

                var obj = {
                    "Attachment": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                that.Headerdata = [];

                sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                this.getView().byId("idExitFull").setVisible(false);
                this.getView().byId("idSummaryTable").setVisible(false);

                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='')", {

                    success: (that._fGetAdvanceHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
                // var oTable = this.getView().byId("idAdvanceExpenseTable");
                // var rowSet = oTable.getItems();
                // rowSet[0].setSelected(true);

                that.getView().getModel("oGlobalModel").setProperty("/Visible", false);

                oBackEndModel.read("/TourClaimSet(Reqid='" + sReqId + "',Pernr='" + sPernr + "')", {
                    urlParameters: {
                        "$expand": "TourExpense/Attachment,Attachments"
                    },
                    success: (that._fGetAdvanceDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, sReqId));
                oBackEndModel.read("/CBSLogs()", {
                    filters: aFilters,

                    success: (that._fGetCBSSummaryDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetAdvanceHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("AdvanceHeaderMDL").setProperty("/Pernr", HeaderPF);
            },

            _fGetAdvanceDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.Headerdata.push(oData);
                that.getView().getModel("AdvanceDetailsMDL").setData(oData);

                SubType = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Subty");
                // var expenseArray = oData.TourExpense.results;

                // for (var i = 0; i < expenseArray.length; i++) {

                //     var Record = {};
                //     var results = [];

                //     Record.results = {
                //         Pernr: expenseArray[i].Attachment.Pernr,
                //         Reqid: expenseArray[i].Attachment.Reqid,
                //         FileName: expenseArray[i].Attachment.FileName,
                //         MimeType: expenseArray[i].Attachment.MimeType,
                //         Value: expenseArray[i].Attachment.Value,
                //         ReqType: expenseArray[i].Attachment.ReqType,
                //         URI: expenseArray[i].Attachment.URI,
                //     };
                //     delete expenseArray[i].Attachment;
                //     $.extend(expenseArray[i], Record.results);
                // }

                that.getView().getModel("ExpenseMDL").setData(oData.TourExpense.results);

                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "S" || that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "X") {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idReturnBtn").setVisible(false);
                    that.getView().byId("idRejectBtn").setVisible(false);
                    that.getView().byId("idApprxDist").setEditable(false);
                    that.getView().byId("idSanctionAmt").setEditable(false);
                }
                else {
                    that.getView().byId("idBtnRecommend").setVisible(true);
                    that.getView().byId("idBtnSanction").setVisible(true);
                    that.getView().byId("idReturnBtn").setVisible(true);
                    that.getView().byId("idRejectBtn").setVisible(true);
                    that.getView().byId("idApprxDist").setEditable(true);
                    that.getView().byId("idSanctionAmt").setEditable(true);
                }

                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "R") {
                    if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/RaPernr")) {
                        that.getView().byId("idBtnRecommend").setVisible(false);
                        that.getView().byId("idBtnSanction").setVisible(false);
                        that.getView().byId("idReturnBtn").setVisible(false);
                        that.getView().byId("idRejectBtn").setVisible(false);
                    }
                    else {
                        that.getView().byId("idBtnRecommend").setVisible(true);
                        that.getView().byId("idBtnSanction").setVisible(true);
                        that.getView().byId("idReturnBtn").setVisible(true);
                        that.getView().byId("idRejectBtn").setVisible(true);
                    }
                    if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/SaPernr")) {
                        that.getView().byId("idBtnRecommend").setVisible(false);
                        that.getView().byId("idBtnSanction").setVisible(false);
                        that.getView().byId("idReturnBtn").setVisible(false);
                        that.getView().byId("idRejectBtn").setVisible(false);
                    }
                    else {
                        that.getView().byId("idBtnRecommend").setVisible(true);
                        that.getView().byId("idBtnSanction").setVisible(true);
                        that.getView().byId("idReturnBtn").setVisible(true);
                        that.getView().byId("idRejectBtn").setVisible(true);
                    }
                }

                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/CurrentApprovalLevel") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/TotalApprovalLevels")) {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                }
                else {
                    that.getView().byId("idBtnSanction").setVisible(false);
                }

                if (oData.RaComments != "") {
                    that.getView().byId("idRAComments").setVisible(true);
                } else {
                    that.getView().byId("idRAComments").setVisible(false);
                }

                if (oData.SaComments != "") {
                    that.getView().byId("idSAComments").setVisible(true);
                } else {
                    that.getView().byId("idSAComments").setVisible(false);
                }
                
                tourtype = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                if (tourtype == "J") {
                    that.getView().byId("idLblTransJD").setVisible(true);
                    that.getView().byId("idDPTransJD").setVisible(true);
                    that.getView().byId("idLblTransJL").setVisible(true);
                    that.getView().byId("idCombTransJL").setVisible(true);
                    that.getView().byId("idLblTransQ").setVisible(true);
                    that.getView().byId("idDPTransQ").setVisible(true);
                    that.getView().byId("idLblTransQL").setVisible(true);
                    that.getView().byId("idCombTransQL").setVisible(true);
                    that.getView().byId("idLblRelLeave").setVisible(true);
                    that.getView().byId("idInpRelLeave").setVisible(true);
                    that.getView().byId("idLblTransOH").setVisible(true);
                    that.getView().byId("idInpTransOH").setVisible(true);
                }
                else {
                    that.getView().byId("idLblTransJD").setVisible(false);
                    that.getView().byId("idDPTransJD").setVisible(false);
                    that.getView().byId("idLblTransJL").setVisible(false);
                    that.getView().byId("idCombTransJL").setVisible(false);
                    that.getView().byId("idLblTransQ").setVisible(false);
                    that.getView().byId("idDPTransQ").setVisible(false);
                    that.getView().byId("idLblTransQL").setVisible(false);
                    that.getView().byId("idCombTransQL").setVisible(false);
                    that.getView().byId("idLblRelLeave").setVisible(false);
                    that.getView().byId("idInpRelLeave").setVisible(false);
                    that.getView().byId("idLblTransOH").setVisible(false);
                    that.getView().byId("idInpTransOH").setVisible(false);
                }

                if (tourtype == "A" || tourtype == "E") {
                    that.getView().byId("idSubTourTypeText").setVisible(true);
                    that.getView().byId("idSubTourType").setVisible(true);
                    // that._getSubTourType();
                }
                else {
                    that.getView().byId("idSubTourTypeText").setVisible(false);
                    that.getView().byId("idSubTourType").setVisible(false);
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

                var oTable = that.getView().getModel("ExpenseMDL");
                var rowSet = oTable.getData();
                var totSanAmt = 0;
                if (rowSet.length > 0) {
                    for (var i = 0; i < rowSet.length; i++) {
                        if (rowSet[i].SelfBankBooking == "Bank With GST") {
                            that.getView().byId("idAdvanceExpenseTable").getItems()[Number(i)].getCells()[10].setEnabled(false);
                            rowSet[i].SanctionedAmt = "0.00";
                        }
                        parseFloat(rowSet[i].SanctionedAmt).toFixed(2);
                        totSanAmt = totSanAmt + Number(rowSet[i].SanctionedAmt);
                    }
                    var totSanAmt1 = totSanAmt.toString();
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", parseFloat(totSanAmt1).toFixed(2));
                }
                else {
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");
                }

                var PayRecover = (that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt") - that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt"));
                that.getView().getModel("AdvanceDetailsMDL").setProperty("/PayRecoverAmt", parseFloat(PayRecover).toFixed(2));

                // that._getTourType();
                // that._getExpenseType();
                // that._getLocation();
            },
            
            _fGetCBSSummaryDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CBSSummaryMDL").setData(oData.results);
                if (oData.results.length > 0) {
                    that.getView().byId("idSummaryTable").setVisible(true);
                }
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
            _getTourType: function () {
                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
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

            _getExpenseType: function () {
                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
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
            _getLocation: function () {
                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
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

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(false);
                that.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(true);
                that.getView().byId("idExitFull").setVisible(false);
            },

            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                window.open(obj.URI);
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
            
            onvalidate: function () {
                var ValidateFlag = false;
                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance")) {
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                    return true;
                } else {
                    ValidateFlag = true;
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "Error");
                    var msg = "Please enter Valid Approximate Distance";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    return false;
                }
                // that.getView().getModel("RequestDetailsMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            onPressRecommend: function () {
                if (that.onvalidate()) {
                    actionButtonId = "idBtnRecommend";
                    successMsg = "Request has been Recommended";
                    actionStatus = "A";
                    actionStatusText = "Recommend";
                    commentsRequired = false;
                    commentsTitle = "Recommend Tour Request";
                    that.onAtionCommentBox();
                }
            },


            onPressSanction: function () {
                if (that.onvalidate()) {
                    actionButtonId = "idBtnSanction";
                    successMsg = "Request has been Sanctioned";
                    actionStatus = "A";
                    actionStatusText = "Sanction";
                    commentsRequired = false;
                    commentsTitle = "Sanction Tour Request";
                    that.onAtionCommentBox();
                }
            },

            onPressReturnBack: function () {
                if (that.onvalidate()) {
                    actionButtonId = "idReturnBtn";
                    successMsg = "Request has been Returned Back";
                    actionStatus = "B";
                    actionStatusText = "Return Back";
                    commentsRequired = true;
                    commentsTitle = "Return Tour Request";
                    that.onAtionCommentBox();
                }
            },

            onPressReject: function () {
                if (that.onvalidate()) {
                    actionButtonId = "idRejectBtn";
                    successMsg = "Request has been Rejected";
                    actionStatus = "X";
                    actionStatusText = "Reject";
                    commentsRequired = true;
                    commentsTitle = "Reject Tour Request";
                    that.onAtionCommentBox();
                }
            },

            onAtionCommentBox: function () {
                var self = that;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: commentsTitle,
                    type: 'Message',
                    content: [
                        new Label({
                            text: commentsTitle,
                            labelFor: 'RecommendDialogTextarea'
                        }),
                        new TextArea('RecommendDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add Comments',
                            maxLength: 250,
                            showExceededText: false,
                            required: commentsRequired
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: actionStatusText,
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('RecommendDialogTextarea').getValue();
                            oDialog.close();
                            self.onUpdatecall(actionStatus, self._sAprComments);
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            onUpdatecall: function (status, comments) {

                sap.ui.core.BusyIndicator.show(0);

                that.getView().byId(actionButtonId).setEnabled(false);
                var oAdvanceData = {};

                var results = [];
                oAdvanceData.TourExpense = {};

                //Header Data
                oAdvanceData.Reqid = that.Headerdata[0].Reqid;
                oAdvanceData.Pernr = that.Headerdata[0].Pernr;
                oAdvanceData.ReqType = that.Headerdata[0].ReqType;
                oAdvanceData.Erdat = that.Headerdata[0].Erdat;
                oAdvanceData.Status = status;
                oAdvanceData.StatusText = that.Headerdata[0].StatusText;
                oAdvanceData.Kzrea = that.Headerdata[0].Kzrea;
                oAdvanceData.Retxt = that.Headerdata[0].Retxt;
                oAdvanceData.Subty = that.Headerdata[0].Subty;
                oAdvanceData.Stext = that.Headerdata[0].Stext;
                oAdvanceData.TourReqReqid = that.Headerdata[0].TourReqReqid;
                oAdvanceData.FromLocation = that.Headerdata[0].FromLocation;
                oAdvanceData.ToLocation = that.Headerdata[0].ToLocation;
                oAdvanceData.StartDate = that.Headerdata[0].StartDate;
                oAdvanceData.StartTime = that.Headerdata[0].StartTime;
                oAdvanceData.EndDate = that.Headerdata[0].EndDate;
                oAdvanceData.EndTime = that.Headerdata[0].EndTime;
                oAdvanceData.ApproxDistance = that.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                oAdvanceData.ReqComments = that.Headerdata[0].ReqComments;
                oAdvanceData.OfficeResumeDate = that.Headerdata[0].OfficeResumeDate;
                oAdvanceData.RaPernr = that.Headerdata[0].RaPernr;
                oAdvanceData.RaName = that.Headerdata[0].RaName;
                oAdvanceData.RaComments = that.Headerdata[0].RaComments;
                oAdvanceData.SaPernr = that.Headerdata[0].SaPernr;
                oAdvanceData.SaName = that.Headerdata[0].SaName;
                oAdvanceData.SaComments = comments;
                oAdvanceData.Edited = that.Headerdata[0].Edited;
                oAdvanceData.TransJoinDate = that.Headerdata[0].TransJoinDate;
                oAdvanceData.TransJoinLoc = that.Headerdata[0].TransJoinLoc;
                oAdvanceData.TransQuarter = that.Headerdata[0].TransQuarter;
                oAdvanceData.TransQuarterLoc = that.Headerdata[0].TransQuarterLoc;
                oAdvanceData.TransOwnHouse = that.Headerdata[0].TransOwnHouse;
                oAdvanceData.TransLeave = that.Headerdata[0].TransLeave;
                oAdvanceData.TourClaimAmt = that.Headerdata[0].TourClaimAmt;
                oAdvanceData.SanctionedAdvncAmt = that.Headerdata[0].SanctionedAdvncAmt;
                oAdvanceData.DepReqid = that.Headerdata[0].DepReqid;
                oAdvanceData.DepStartDate = that.Headerdata[0].DepStartDate;
                oAdvanceData.DepEndDate = that.Headerdata[0].DepEndDate;

                oAdvanceData.TourExpense = that.getView().getModel("ExpenseMDL").getData();
                for (var i = 0; i < oAdvanceData.TourExpense.length; i++) {
                    if (oAdvanceData.TourExpense[i].EligibilityAmt == undefined || oAdvanceData.TourExpense[i].EligibilityAmt == "") {
                        oAdvanceData.TourExpense[i].EligibilityAmt = "0";
                    }

                }

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt") == undefined || this.getView().getModel("AdvanceDetailsMDL").getProperty("/TransJoinDate") == "") {
                    oAdvanceData.SanctionedTotalAmt = "0";
                }
                else {
                    oAdvanceData.SanctionedTotalAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                }

                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt") == "" || this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt") == undefined) {
                    oAdvanceData.PayRecoverAmt = "0.00";
                }
                else {
                    oAdvanceData.PayRecoverAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/PayRecoverAmt");
                }

                // var aDataS = oAdvanceData.TourExpense.results;
                // for (var i = 0; i < aDataS.length; i++) {
                //     if (aDataS[i].Attachment == undefined || aDataS[i].Attachment == "") {
                //         //var Attachment = {};
                //         var AttachmentObj = {
                //             Pernr: aDataS[i].Pernr,
                //             Reqid: aDataS[i].Reqid,
                //             FileName: aDataS[i].FileName,
                //             MimeType: aDataS[i].MimeType,
                //             Value: aDataS[i].Value,
                //             ReqType: aDataS[i].ReqType,
                //             URI: aDataS[i].URI,
                //         };

                //         //Object.assign({}, aDataS[i]);
                //        // $.extend(aDataS[i].Attachment, AttachmentObj);

                //        aDataS[i].Attachment=AttachmentObj;

                //         delete aDataS[i].FileName;
                //         delete aDataS[i].MimeType;
                //         delete aDataS[i].Value;
                //         delete aDataS[i].ReqType;
                //         delete aDataS[i].URI;
                //     }

                // }


                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
                oBackEndModel.setUseBatch(false);
                // sap.ui.core.BusyIndicator.show(0);

                //var att = { Attachment: {} };
                //for (var i = 0; i < oAdvanceData.TourExpense.results.length; i++) {
                //  delete oAdvanceData.TourExpense.results[i].Attachment;
                // delete oAdvanceData.TourExpense.results[i].Attachment.Pernr;
                // delete oAdvanceData.TourExpense.results[i].Attachment.Reqid;
                // delete oAdvanceData.TourExpense.results[i].Attachment.FileName;
                // delete oAdvanceData.TourExpense.results[i].Attachment.MimeType;
                // delete oAdvanceData.TourExpense.results[i].Attachment.Value;
                // delete oAdvanceData.TourExpense.results[i].Attachment.ReqType;
                // delete oAdvanceData.TourExpense.results[i].Attachment.URI;
                // delete oAdvanceData.TourExpense.results[i].Attachment._metadata;
                // $.extend(oAdvanceData.TourExpense.results[i], att);
                //oAdvanceData.TourExpense.results[i].push(Attachment);

                //}



                oBackEndModel.create(
                    "/ApproveClaimSet", oAdvanceData, {
                    success: jQuery.proxy(that._fupdateSuccess, that),
                    error: jQuery.proxy(that._fBackEndInvocationError1, that)
                });


            },

            _fupdateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success(successMsg, {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getView().byId(actionButtonId).setEnabled(true);
                            that.getOwnerComponent().getRouter().navTo("RequestView");
                        }
                    }
                });
            },

            _fBackEndInvocationError1: function (oData, response) {
                that.getView().byId(actionButtonId).setEnabled(true);
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RequestView");
                        }
                    }
                });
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
                var oModel = that.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = that;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = that.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    that.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in that browser.');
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

                    if (ftype === "image/jpeg") {
                        ftype1 = ".JPG";
                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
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
                            MimeType: ftype1.toString(),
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
                            var pt = that;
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


            },

            onattachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ProjectData").getObject();
                window.open(obj.URI);
            },
            onPressFileLink: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                window.open(obj.URI);

            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = that.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },
            onDeleteFileItem: function (oEvent) {
                var oModel = that.getView().getModel("ProjectData");
                if (oModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oModel.oData.Attachment.results.length; i++) {
                        if (oModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oModel.oData.Attachment.results.splice(i, 1);
                        }
                    }
                }
                oModel.refresh();
                oModel.updateBindings();
            },
            onPressInfo: function () {

                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                if (Kzrea != undefined) {

                    if (!that._idOpenDialogNotification) {
                        that._idOpenDialogNotification = sap.ui.xmlfragment("ClaimNotification",
                            "ztrmgtapp.Fragment.Notification", that);
                        that.getView().addDependent(that._idOpenDialogNotification);
                    }

                    // var uri = "(p_pernr='" + that.CompanyCode + "',p_branch='" + that.branch + "',p_ZZONE='" + that.zone + "')/Set";


                    // that._idOpenDialogNotification.setModel(that.oValueHelpModel);
                    // sap.ui.core.Fragment.byId("Notification", "idtable").bindItems({
                    //     path: '/ZTV_GW_TRAVEL_ADVANCE_SRV',
                    //     template: sap.ui.core.Fragment.byId("Notification", "template").clone(),
                    //     filters: aFilters,
                    //     templateShareable: false

                    // });
                    that._idOpenDialogNotification.open();
                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sReqId));
                    aFilters.push(new sap.ui.model.Filter("DeptValue3", sap.ui.model.FilterOperator.EQ, "APP"));
                    aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));
                    aFilters.push(new sap.ui.model.Filter("DeptValue1", sap.ui.model.FilterOperator.EQ, SubType));
                    aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Notification"));

                    var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
                    //sap.ui.core.BusyIndicator.show();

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
                that.getView().getModel("NotificationMDL").setData(oData.results);
                that.getView().getModel("NotificationMDL").updateBindings();
            },
            OnPressCancelInfo: function () {
                that._idOpenDialogNotification.close();
            },
            onPressAdd: function (oEvent) {

                if (that.getView().byId("idAdvanceExpenseTable").getItems().length != 0) {

                    var table = that.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();
                    if ((table.Sptxt == "") || (table.StartDate == "") || (table.EndDate == "") || (table.StartTime == "") || (table.EndTime == "") ||
                        (table.FromLocation == "") || (table.ToLocation == "") || (table.ApproxDistance == "") || (table.EstAdvanceAmt == "")) {
                        var msg = "Please enter all the fields in the selected row before adding a new row";
                        MessageBox.warning(msg, {
                            title: "Information"
                        });
                    }
                    else {
                        // that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                        var Model = that.getView().getModel("ExpenseMDL").getData();
                        Model.push({
                            "Sptxt": "",
                            "StartDate": "",
                            "EndDate": "",
                            "StartTime": "",
                            "EndTime": "",
                            "FromLocation": "",
                            "ToLocation": "",
                            "OthersFromLoc": "",
                            "OthersToLoc": "",
                            "ApproxDistance": "",
                            "EstAdvanceAmt": "",
                            "ReqComments": "",
                            "Attachment": [],
                        });
                        that.getView().getModel("ExpenseMDL").setData(Model);
                        var oTable = that.getView().byId("idAdvanceExpenseTable");
                        var rowSet = oTable.getItems();
                        var table = that.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/");
                        rowSet[table.length - 1].setSelected(true);
                        // var oTable = that.getView().byId("idAdvanceExpenseTable");
                        // var rowSet = oTable.getItems();
                        // for (var i = 0; i < rowSet.length; i++) {
                        //     rowSet[i].setSelected(true);
                        // }
                    }
                } else {
                    // that.getView().getModel("oGlobalModel").setProperty("/Editable", false);
                    var Model = that.getView().getModel("ExpenseMDL").getData();
                    Model.push({
                        "Sptxt": "",
                        "StartDate": "",
                        "EndDate": "",
                        "StartTime": "",
                        "EndTime": "",
                        "FromLocation": "",
                        "ToLocation": "",
                        "OthersFromLoc": "",
                        "OthersToLoc": "",
                        "ApproxDistance": "",
                        "EstAdvanceAmt": "",
                        "ReqComments": "",
                        "Attachment": [],
                    });
                    that.getView().getModel("ExpenseMDL").setData(Model);
                    var oTable = that.getView().byId("idAdvanceExpenseTable");
                    var rowSet = oTable.getItems();
                    var table = that.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/");
                    rowSet[table.length - 1].setSelected(true);
                    // var oTable = that.getView().byId("idAdvanceExpenseTable");
                    // var rowSet = oTable.getItems();
                    // for (var i = 0; i < rowSet.length; i++) {
                    //     rowSet[i].setSelected(true);
                    // }
                }



            },

            onPressDelete: function (oEvent) {
                var selectedItem = that.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var oModel = that.getView().getModel("ExpenseMDL");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                that.getView().getModel("ExpenseMDL").setData(oData);
            },

            onChangeExpenseType: function (oEvent) {
                that.exTable = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                var Kzrea = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");
                var Spkzl = that.exTable.Spkzl;
                that.exTable.SanctionedAmt = "0";
                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sPernr));
                aFilters.push(new sap.ui.model.Filter("DeptValue3", sap.ui.model.FilterOperator.EQ, "REQ"));
                aFilters.push(new sap.ui.model.Filter("DeptValue4", sap.ui.model.FilterOperator.EQ, Spkzl));
                aFilters.push(new sap.ui.model.Filter("DeptValue2", sap.ui.model.FilterOperator.EQ, Kzrea));
                //aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Notification"));
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Eligibility"));

                var oBackEndModel = that.getOwnerComponent().getModel("ClaimOdata");
                //sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/ValuehelpSet()", {
                    filters: aFilters,
                    success: (that._fGetExpenseInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });



            },

            _fGetExpenseInfoSuccess: function (oData) {
                //that.getView().getModel("NotificationMDL").setData(oData.results);
                var data = that.getView().getModel("ExpenseMDL").getData();
                if (oData.results.length != 0) {
                    that.exTable.EligibilityAmt = (oData.results[0].DeptValue2 === "") ? "0" : oData.results[0].DeptValue2;
                } else {
                    that.exTable.EligibilityAmt = "0";
                }
                that.getView().getModel("ExpenseMDL").updateBindings();
            },

            onPressUpload: function (oEvent) {
                if (!that._idOpenDialogAttachment) {
                    that._idOpenDialogAttachment = sap.ui.xmlfragment("Attachment",
                        "ztrmgtapp.Fragment.AdvanceAttachment", that);
                    that.getView().addDependent(that._idOpenDialogAttachment);
                }
                // that.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                that.table = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();


                that._idOpenDialogAttachment.open();
            },

            //Event triggered on Attachment Dialog OK button is triggered
            onPressOKAttachment: function (oEvent) {

                var oUploadCollection = sap.ui.core.Fragment.byId("Attachment", "UploadCollection"),
                    AttLength = oUploadCollection.getItems().length;

                if (AttLength > 0) {
                    var oModel = that.getView().getModel("ProjectData");
                    var oModelData = oModel.getData();
                    //var aFinalAttachArray = [];
                    var aAttachObj = {
                        Pernr: sPernr,
                        Reqid: sReqId,
                        FileName: oModelData.Attachment[0].FileName,
                        MimeType: oModelData.Attachment[0].MimeType,
                        Value: oModelData.Attachment[0].Value
                    };
                    // aFinalAttachArray.push(aAttachObj);


                    // var table = that.getView().byId("idAdvanceExpenseTable").getSelectedItem().getBindingContext("ExpenseMDL").getObject();


                    // var results = [];
                    //table.Attachment = results;
                    //table.Attachment.results = aFinalAttachArray;


                    //table.Attachment = aFinalAttachArray;
                    that.table.Attachment = aAttachObj;



                    // var model = that.getView().getModel("ExpenseMDL").getData();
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
                that._idOpenDialogAttachment.close();



            },

            onPressCancelAttachment: function () {

                that._idOpenDialogAttachment.close();
                // that._idOpenDialogAttachment.destroy();
                // that._idOpenDialogAttachment = null;

            },
            onChangeSanctionedAmt: function () {
                // that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");
                // var SanTotamt = that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                var oTable = that.getView().getModel("ExpenseMDL");
                var rowSet = oTable.getData();
                var totSanAmt = 0;
                if (rowSet.length > 0) {
                    for (var i = 0; i < rowSet.length; i++) {
                        parseFloat(rowSet[i].SanctionedAmt).toFixed(2);
                        totSanAmt = totSanAmt + Number(rowSet[i].SanctionedAmt);
                    }
                    var totSanAmt1 = totSanAmt.toString();
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", parseFloat(totSanAmt1).toFixed(2));
                }
                else {
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");
                }
                var PayRecover = (that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt") - that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt"));
                that.getView().getModel("AdvanceDetailsMDL").setProperty("/PayRecoverAmt", parseFloat(PayRecover).toFixed(2));
            },

            onChangeEstAdvAmt: function () {
                that.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", "");
                //that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", "");
                var amt = that.getView().getModel("AdvanceDetailsMDL").getProperty("/TourClaimAmt");
                //var SanTotamt = that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedTotalAmt");
                var oTable = that.getView().getModel("ExpenseMDL");
                var rowSet = oTable.getData();
                for (var i = 0; i < rowSet.length; i++) {
                    var totamt = Number(amt) + Number(rowSet[i].EstAdvanceAmt);
                    //  var totamt1 = Number(SanTotamt) + Number(rowSet[i].SanctionedAmt);
                    amt = totamt;
                    //SanTotamt = totamt1;
                }

                var Advamt = totamt.toString();
                //var Advamt1 = totamt1.toString();
                that.getView().getModel("AdvanceDetailsMDL").setProperty("/TourClaimAmt", Advamt);
                //that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedTotalAmt", Advamt1);


            },
        });
    });
