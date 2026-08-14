sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankfappr/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "zbankfappr/model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, formatter, Filter, FilterOperator) {
        "use strict";
        var that, BnkQtrHeaderMDl, sPernr, ExtQtrDetails, PossessionDateMDL, sOthersPernr, SReqid, odateFrom, odateTo, rPernr;

        return Controller.extend("zbankfappr.controller.AdminRequestBankQuarter", {
            f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminRequestBankQuarter").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sPernr = oArgs.sPernr;
                SReqid = "";
                ExtQtrDetails = new JSONModel([]);
                this.getView().setModel(ExtQtrDetails, "ExtQtrDetails");

                PossessionDateMDL = new JSONModel([]);
                this.getView().setModel(PossessionDateMDL, "PossessionDateMDL");

                this.getData();
            },
            onPressAppExtReq: function () {
                if (!this.idOpenDialogExtProperty) {
                    this.idOpenDialogExtProperty = sap.ui.xmlfragment("extRequest",
                        "zbankfappr.Fragment.ExtRequest", this);
                    this.getView().addDependent(this.idOpenDialogExtProperty);
                }
                this.idOpenDialogExtProperty.open();

            },
            onPressExtCancel: function () {
                this.idOpenDialogExtProperty.destroy();
                this.idOpenDialogExtProperty = null;

            },
            handledownloadExt: function (oEvent) {
                var oDownsReqId = oEvent.getSource().getParent().mAggregations.cells[0].mProperties.text;

                var sSource = "/sap/opu/odata/sap/ZSQ_STAFF_QUARTERS_REQUEST_SRV/AttachSet(ReqId='" + oDownsReqId + "',FileType='EXTENSION')/$value";
                window.open(sSource);
            },
            handledownloadTemplate: function () {
                var oDownsTReqId = ExtQtrDetails.getProperty("/Reqid");
                var sSource = "/sap/opu/odata/sap/ZSQ_STAFF_QUARTERS_REQUEST_SRV/AttachSet(ReqId='" + oDownsTReqId + "',FileType='EXTENSION')/$value";
                window.open(sSource);
            },
            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();


                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminHomeBankQuarter", true);

            },
            getData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                    //   sPernr = "00027751";
                }
                //Displaying Header details
                oBackEndModel.read("/HeaderSet('" + sPernr + "')", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/Header", oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("oGlobalModel").getProperty("/Header").Pernr;
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("oGlobalModel").setProperty("/Header/Pernr", HeaderPF);
                that.getView().getModel("oGlobalModel").setProperty("/sPernr", sPernr);
                that.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", sOthersPernr);
                var otoday = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd-MM-yyyy",
                });
                var otoday1 = oFormatDate.format(otoday);
                var firstDay = new Date(otoday.getFullYear(), otoday.getMonth(), 1);
                var lastDay = new Date(otoday.getFullYear(), otoday.getMonth() + 1, 10);
                var lastDay1 = oFormatDate.format(lastDay);
                var firstDay1 = oFormatDate.format(firstDay);

                that.getView().byId("idDPTo").setValue(lastDay1);
                that.getView().byId("idDPFrom").setValue(firstDay1);
                that.onSearch();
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
            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zbankfappr.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                this._idOpenDialogSwitchUser.open();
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

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPernr = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPernr = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.getData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                // sRequestId = "";
                var oBackEndModel = this.getOwnerComponent().getModel();

                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr) {
                    this.getData();
                }
            },
            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },
          

onSearch: function () {
    sap.ui.core.BusyIndicator.show();

    var odateFrom = that.getView().byId("idDPFrom").getDateValue();
    var odateTo = that.getView().byId("idDPTo").getDateValue();

    if (odateFrom && odateTo) {

        odateFrom.setHours(0, 0, 0, 0);
        odateTo.setHours(0, 0, 0, 0);

        var odateFromUTC = new Date(odateFrom.getTime() - odateFrom.getTimezoneOffset() * 60000);
        var odateToUTC = new Date(odateTo.getTime() - odateTo.getTimezoneOffset() * 60000);

        var oFormatDate = sap.ui.core.format.DateFormat.getDateInstance({
            pattern: "yyyy-MM-dd"
        });

        var odateFromFormatted = oFormatDate.format(odateFromUTC);
        var odateToFormatted = oFormatDate.format(odateToUTC);

        var aFiltersNew = [
            new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr),
            new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.GE, odateFromFormatted),
            new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.LE, odateToFormatted)
        ];

        var oBackEndModel = that.getOwnerComponent().getModel();
        oBackEndModel.read("/StaffQuaterRequestSet", {
            filters: aFiltersNew,
            success: that.fgetStaffQuarterRequestSuccess,
            error: that._fBackEndInvocationError
        });
  
} else {
    sap.ui.core.BusyIndicator.hide();
    sap.m.MessageBox.success   
     sap.m.MessageBox.success("Please select From and To Dates")
}

  },
            onSelState: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var sState = oEvent.getParameters().newValue;
                that.getView().byId("idcomCity").setSelectedKey("");
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("State", sap.ui.model.FilterOperator.EQ, sState));
                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.read("/StatecitySet()", {
                    filters: aFilters,
                    success: (that.fgetCitySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            fgetCitySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sCityDetails;
                sCityDetails = new JSONModel([]);
                that.getView().setModel(sCityDetails, "sCityDetails");
                that.getView().getModel("sCityDetails").setData(oData.results);
            },


            fgetStaffQuarterRequestSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                var sQtrRqList;
                sQtrRqList = new JSONModel([]);
                that.getView().setModel(sQtrRqList, "sQtrRqList");
                that.getView().getModel("sQtrRqList").setData(oData.results);

                that.getOwnerComponent().setModel(sQtrRqList, "sQtrRqListNew");

            },
            onPressNavigate: function (oEvent) {
                var oTitle = oEvent.getParameters().section.mProperties.title;
                if (oTitle == "Extension Request") {
                    this.getView().byId("idBtnExt").setVisible(true);
                    var aFiltersRequn = [];
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    aFiltersRequn.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/ExtensionSet()", {
                        filters: aFiltersRequn,
                        success: (this._fGetExtDtlsSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                } else if (oTitle == "Quarter Request") {
                    this.getView().byId("idBtnExt").setVisible(false);
                }

            },

            _fGetExtDtlsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sExtDetails;
                sExtDetails = new JSONModel([]);
                that.getView().setModel(sExtDetails, "sExtDetails");
                that.getView().getModel("sExtDetails").setData(oData.results);
            },

            onSelRowExt: function (oEvent) {
                var ocrmTbl = this.getView().byId("idExtTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();



                if (btnsDisplayRowCnt.length > 1 || btnsDisplayRowCnt.length == 0) {
                    sap.m.MessageBox.success("Please select only one Request");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    this.getView().byId("idBtnExt").setEnabled(false);
                    return;
                }
                this.getView().byId("idBtnExt").setEnabled(true);
                if (btnsDisplayRowCnt.length >= 1) {
                    var oExtReqid = oEvent.getSource().getModel("sExtDetails").getData()[btnsDisplayRowCnt[0]].Reqid;
                    var oExtProid = oEvent.getSource().getModel("sExtDetails").getData()[btnsDisplayRowCnt[0]].PropertyId;
                    var oExtDate = oEvent.getSource().getModel("sExtDetails").getData()[btnsDisplayRowCnt[0]].ExtensionDate;

                    var oExtPoss = oEvent.getSource().getModel("sExtDetails").getData()[btnsDisplayRowCnt[0]].PossessionDate;
                    var oExtComm = oEvent.getSource().getModel("sExtDetails").getData()[btnsDisplayRowCnt[0]].Comments;
                    var oExtDown = oEvent.getSource().getModel("sExtDetails").getData()[btnsDisplayRowCnt[0]].Url;

                    ExtQtrDetails.setProperty("/Reqid", oExtReqid);
                    ExtQtrDetails.setProperty("/PropertyId", oExtProid);

                    ExtQtrDetails.setProperty("/ExtensionDate", oExtDate);
                    ExtQtrDetails.setProperty("/PossessionDate", oExtPoss);
                    ExtQtrDetails.setProperty("/Comments", oExtComm);
                    ExtQtrDetails.setProperty("/Url", oExtDown);

                }
            },

            onSelRow: function (oEvent) {
                var index = oEvent.getParameter('rowIndex');
                var Obj = oEvent.mParameters.rowContext.oModel.oData[index];
                if (Obj.CurrentApprovalLevel == "0" && Obj.ReqStatus == "CLOSED") {
                    this.getView().byId("idBtnPDate").setVisible(true);
                }
                else {
                    this.getView().byId("idBtnPDate").setVisible(false);
                }
                PossessionDateMDL.setProperty("/PropertyId", Obj.PropertyId);
                PossessionDateMDL.setProperty("/Pernr", Obj.Pernr);
                PossessionDateMDL.setProperty("/ReqId", Obj.ReqId);
                PossessionDateMDL.setProperty("/PossessionDate", Obj.PossessionDate);

            },

            onPressPDate: function () {
                if (!this.idOpenDialogActualPDate) {
                    this.idOpenDialogActualPDate = sap.ui.xmlfragment("PossessionDate",
                        "zbankfappr.Fragment.ActualPossesionDate", this);
                    this.getView().addDependent(this.idOpenDialogActualPDate);
                }
                this.idOpenDialogActualPDate.open();
            },

            onPressDPCancel: function () {
                this.idOpenDialogActualPDate.destroy();
                this.idOpenDialogActualPDate = null;
            },

            onPressDPSubmit: function (oEvent) {
                var ActualPDate = this.getView().getModel("PossessionDateMDL").getProperty("/ActualPossesionDate");
                if (ActualPDate == "" || ActualPDate == null) {
                    sap.m.MessageBox.error("Please select Actual Possesion Date before submitting!");
                    return;
                }

                var PropertyId = this.getView().getModel("PossessionDateMDL").getProperty("/PropertyId"),
                    Pernr = this.getView().getModel("PossessionDateMDL").getProperty("/Pernr"),
                    ReqId = this.getView().getModel("PossessionDateMDL").getProperty("/ReqId"),
                    ActualPossesionDate = this.getView().getModel("PossessionDateMDL").getProperty("/ActualPossesionDate");
                ActualPossesionDate.setHours(12, 0, 0);
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.callFunction("/ActualFlatPossesion", {
                    urlParameters: {
                        PropertyId: PropertyId,
                        Pernr: Pernr,
                        ReqId: ReqId,
                        ActualPossesionDate: ActualPossesionDate
                    },
                    success: (that._fGetActualPDateSucces),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetActualPDateSucces: function (odata) {
                sap.ui.core.BusyIndicator.hide();
                that.idOpenDialogActualPDate.destroy();
                that.idOpenDialogActualPDate = null;
                sap.m.MessageBox.success("Request submitted successfully!");
            },

            onPressExtSubmit: function (oEvent) {

                this.onApproveRejectText = oEvent.getSource().mProperties.text;

                if (this.onApproveRejectText == "Approve") {
                    this.getView().getModel("ExtQtrDetails").setProperty("/ReqStatus", "APPROVED");
                } else if (this.onApproveRejectText == "Reject") {
                    this.getView().getModel("ExtQtrDetails").setProperty("/ReqStatus", "REJECTED");
                }



                var oExtQtrDetails = this.getView().getModel("ExtQtrDetails");
                var oExtComments = this.getView().getModel("ExtQtrDetails").getProperty("/Approver1Comment");

                if (oExtComments == "" || oExtComments == undefined) {
                    sap.m.MessageBox.success("Please enter comments");
                    return;
                }

                var payloadExt = {
                    "Reqid": this.getView().getModel("ExtQtrDetails").getProperty("/Reqid"),
                    "PropertyId": this.getView().getModel("ExtQtrDetails").getProperty("/PropertyId"),
                    "Pernr": sPernr,
                    "ReqStatus": this.getView().getModel("ExtQtrDetails").getProperty("/ReqStatus"),
                    "Comments": this.getView().getModel("ExtQtrDetails").getProperty("/Comments"),
                    "PossessionDate": this.getView().getModel("ExtQtrDetails").getProperty("/ExtensionDate"),
                    "ExtensionDate": this.getView().getModel("ExtQtrDetails").getProperty("/PossessionDate"),
                    "FileName": this.getView().getModel("ExtQtrDetails").getProperty("/FileName"),
                    "MimeType": this.getView().getModel("ExtQtrDetails").getProperty("/MimeType"),
                    "Content": this.getView().getModel("ExtQtrDetails").getProperty("/Content"),
                    "Approver1": sPernr,
                    "Approver1Name": "",
                    "Approver1Comment": this.getView().getModel("ExtQtrDetails").getProperty("/Approver1Comment"),
                    "Approver1Date": null,
                    "CurrentApprover": sPernr,
                    "CurrentApprovalLevel": "1"


                };

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/ExtensionSet", payloadExt, {
                    success: jQuery.proxy(this._fcreateExtSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },
            _fcreateExtSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    if (this.onApproveRejectText === "Approve") {
                        sap.m.MessageBox.success("Extension Request approved successfully");
                    } else if (this.onApproveRejectText === "Reject") {
                        sap.m.MessageBox.success("Extension Rejected successfully");
                    }

                    this.getView().getModel("ExtQtrDetails").setData({});
                    this.onPressExtCancel();
                    this.getView().byId("idBtnExt").setEnabled(false);
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var aFiltersRequt = [];
                    aFiltersRequt.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/ExtensionSet()", {
                        filters: aFiltersRequt,
                        success: (this._fGetExtDtlsSuccess),
                        error: (this._fBackEndInvocationError)
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            onPressReqID: function (oEvent) {
                sap.ui.core.BusyIndicator.hide();
                SReqid = oEvent.getSource().mProperties.text;
                var reqStatus = oEvent.getSource().getParent().mAggregations.cells[4].mProperties.text;
                var reqLevel = oEvent.getSource().getParent().mAggregations.cells[15].mProperties.text;
                rPernr = oEvent.getSource().getParent().mAggregations.cells[0].mProperties.text;
                if (reqStatus == 'APPROVED' || reqStatus == 'Declined' || reqStatus == 'CLOSED' || reqStatus == "DECLINED" || reqStatus == "Rejected") {

                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("AdminApproveBankView", {
                        ReqId: SReqid,
                        reqLevel: reqLevel,
                        sPernr: sPernr,
                        rPernr: rPernr
                    });
                    sap.ui.core.BusyIndicator.hide();
                } else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("AdminApproveBankQuarter", {
                        ReqId: SReqid,
                        reqLevel: reqLevel,
                        sPernr: sPernr,
                        rPernr: rPernr
                    });
                    sap.ui.core.BusyIndicator.hide();
                }
            },
            filterGlobally: function (oEvent) {
                var sQuery = oEvent.getParameter("query");
                var array1 = that.getView().getModel("sQtrRqList").getData();
                if (sQuery == "") {
                    that.onSearch();
                } else {
                    var array2 = [];

                    for (var a = 0; a < array1.length; a++) {
                        if (array1[a].ReqId == sQuery) {
                            array2.push(array1[a]);
                        }
                    }

                    that.getView().getModel("sQtrRqList").setData(array2);
                }
            },
            _filter: function () {
                var oFilter = null;

                if (that._oGlobalFilter) {
                    oFilter = new Filter([that._oGlobalFilter], true);
                }
                that.getView().byId("idTableAppr").getBinding().filter(oFilter, "Application");
                that.getView().byId("idTableAppr").getModel().refresh();
            },
        });
    });
