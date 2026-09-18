sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankfappr/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "zbankfappr/model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, formatter, Filter, FilterOperator) {
        "use strict";
        var that, BnkQtrHeaderMDl,PropertyId,FlatNumber, sAttachDetails, sPernr, sOthersPernr, sSelFlatDetails, SReqid, odateFrom, rPernr, sAttachment, odateTo, oBackEndModel, reqLevel, BankQtrDetails, sReqStatus, sReqComments, sReqpossDate;

        return Controller.extend("zbankfappr.controller.AdminApproveBankView", {
            f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
             
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminApproveBankView").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                SReqid = oArgs.ReqId;
                reqLevel = oArgs.reqLevel;
                sPernr = oArgs.sPernr;
                rPernr = oArgs.rPernr;
                sAttachDetails = new JSONModel();
                that.getView().setModel(sAttachDetails, "sAttachDetails");
                BankQtrDetails = new JSONModel([]);
                this.getView().setModel(BankQtrDetails, "BankQtrDetails");
                this.getView().getModel("BankQtrDetails").setData({});

                sSelFlatDetails = new JSONModel();
                that.getView().setModel(sSelFlatDetails, "sSelFlatDetails");
                sAttachment = [];
                this.getData();
            },

            getData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var sStatusDetails;
                var sStatusDetailsArray = [{}];
                sStatusDetails = new JSONModel([]);
                that.getView().setModel(sStatusDetails, "sStatusDetails");

                var oSourceData = that.getOwnerComponent().getModel("sQtrRqListNew").getData();
                var oPropDetailsRemove = [];
                var sPrtyDetailsRemove = oSourceData;
                for (var j = 0; j < sPrtyDetailsRemove.length; j++) {
                    if (sPrtyDetailsRemove[j].ReqId == SReqid) {
                        oPropDetailsRemove.push(sPrtyDetailsRemove[j]);
                    }
                }
                that.getView().getModel("sQtrRqListNew").setData(oPropDetailsRemove);
                 PropertyId = oPropDetailsRemove[0].PropertyId;
                 FlatNumber = oPropDetailsRemove[0].FlatNumber;
                sap.ui.core.BusyIndicator.hide();
            },

            // _fGetAttachSuccess: function (oData) {
            //     // sap.ui.core.BusyIndicator.hide();
            //     var sAttachDetails;
            //     sAttachDetails = new JSONModel();
            //     that.getView().setModel(sAttachDetails, "sAttachDetails");
            //     that.getView().getModel("sAttachDetails").setData(oData.results);
            //     BankQtrDetails.setProperty("/minDateMonthYr", new Date());
            // },
            _fGetAttachSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                window.open(oData.results[0].Uri);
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


            handledownload: function () {

                var sDownData = that.getView().getModel("sAttachDetails").getData();

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getRows();
                sReqStatus = that.getView().getModel("BankQtrDetails").getProperty("/Status"),
                    sReqComments = that.getView().getModel("BankQtrDetails").getProperty("/Comments");

                if (btnsDisplayRowCnt.length == 0) {
                    sap.m.MessageBox.warning("Please select at least one Flat");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    return;
                }


                if (sDownData[1].FileName != "") {
                    var sREQUESTOR = 'APPROVER';
                    // var sReqidnew = 'SQ123';
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var oServiceURL = oBackEndModel.sServiceUrl;
                    var sSource = oServiceURL + "/AttachSet(ReqId='" + SReqid + "',Pernr='" + sPernr + "',FileType='" + sREQUESTOR + "')/$value";
                    window.open(sSource);
                } else {
                    sap.m.MessageBox.success("Request does not have any attachment");
                    return;
                }
            },

            onpressdownload: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                var oServiceURL = oBackEndModel.sServiceUrl;
                var sSource = oServiceURL + "/AllotmentLetterSet(ReqId='" + SReqid + "',Pernr='" + sPernr + "',PropertyId='" + PropertyId + "',FlatNumber='" + FlatNumber + "')/$value";
                window.open(sSource);
            },

            handledownloadTemplate1: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                var aFiltersReq = [];
                aFiltersReq.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                aFiltersReq.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, SReqid));

                //Displaying Header details
                oBackEndModel.read("/AttachSet()", {
                    filters: aFiltersReq,
                    success: (that._fGetAttachSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            handledownloadTemplate: function () {
                var sDownData = that.getView().getModel("sAttachDetails").getData();

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                // var myTableRows = ocrmTbl.getRows();
                if (btnsDisplayRowCnt.length == 0) {
                    sap.m.MessageBox.warning("Please select at least one Flat");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    return;
                } else {
                    var oPropIdData = this.getView().getModel("sSelFlatDetails").getData();
                    var oPropId = oPropIdData.PropertyId;
                    var oFlatId = oPropIdData.FlatNumber;
                    var oDatTime1 = oPropIdData.PossessionDate;
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "YYYYMMdd",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var oServiceURL = oBackEndModel.sServiceUrl;
                    var sSource = oServiceURL + "/AllotmentLetterSet(ReqId='" + SReqid + "',Pernr='" + oDatTime + "',PropertyId='" + oPropId + "',FlatNumber='" + oFlatId + "')/$value";
                    window.open(sSource);
                }

            },

        });
    });
