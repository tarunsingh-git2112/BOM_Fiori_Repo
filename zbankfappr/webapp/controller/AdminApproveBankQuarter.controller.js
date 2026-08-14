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
        var that, PropertyIdAt, FlatNumberAt, sAttachDetails, BnkQtrHeaderMDl, sPernr, sOthersPernr, sSelFlatDetails, SReqid, odateFrom, rPernr, sAttachment, odateTo, oBackEndModel, reqLevel, BankQtrDetails, sReqStatus, sReqComments, sReqpossDate, ReqStatus;

        return Controller.extend("zbankfappr.controller.AdminApproveBankQuarter", {
            f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminApproveBankQuarter").attachPatternMatched(this._onObjectMatched, this);


            },
            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                SReqid = oArgs.ReqId;
                reqLevel = oArgs.reqLevel;
                sPernr = oArgs.sPernr;
                rPernr = oArgs.rPernr;
                BankQtrDetails = new JSONModel([]);
                this.getView().setModel(BankQtrDetails, "BankQtrDetails");
                this.getView().getModel("BankQtrDetails").setData({});

                sSelFlatDetails = new JSONModel();
                that.getView().setModel(sSelFlatDetails, "sSelFlatDetails");
                sAttachment = [];
                this.getData();
            },

            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                ocrmTbl.removeSelectionInterval(0, tblRowscount);
                that.getView().getModel("sSelFlatDetails").setData({});
                that.getView().getModel("sQtrRqListNew").refresh();


                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminRequestBankQuarter", {
                    sPernr: sPernr
                });
                // }
            },

            getData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }

                var sStatusDetails;
                var sStatusDetailsArray = [{}];
                sStatusDetails = new JSONModel([]);
                that.getView().setModel(sStatusDetails, "sStatusDetails");
                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();

                if (reqLevel === "1") {
                    BankQtrDetails.setProperty("/FlatNoE", true);
                } else if (reqLevel === "2") {
                    BankQtrDetails.setProperty("/FlatNoE", true);
                    ocrmTbl.addSelectionInterval(0, tblRowscount - 1);
                } else if (reqLevel === "3") {
                    BankQtrDetails.setProperty("/FlatNoE", true);
                    ocrmTbl.addSelectionInterval(0, tblRowscount - 1);
                }

                if (reqLevel == 1) {
                    sStatusDetailsArray.push({
                        "Status": "LOCKED",
                        "Key": "LOCKED"

                    }, {
                        "Status": "REJECTED",
                        "Key": "REJECTED",
                    }
                    );
                    this.getView().byId("idlblEFN").setVisible(false);
                    this.getView().byId("idinpEFN").setVisible(false);
                } else if (reqLevel == 2) {
                    sStatusDetailsArray.push({
                        "Status": "LOCKED",
                        "Key": "LOCKED"

                    }, {
                        "Status": "REJECTED",
                        "Key": "REJECTED",
                    });
                } else if (reqLevel == 3) {
                    sStatusDetailsArray.push({
                        "Status": "APPROVED",
                        "Key": "APPROVED"

                    }, {
                        "Status": "REJECTED",
                        "Key": "REJECTED",
                    });
                }
                that.getView().getModel("sStatusDetails").setData(sStatusDetailsArray);

                var oSourceData = that.getOwnerComponent().getModel("sQtrRqListNew").getData();
                var oPropDetailsRemove = [];
                var sPrtyDetailsRemove = oSourceData;
                for (var j = 0; j < sPrtyDetailsRemove.length; j++) {
                    if (sPrtyDetailsRemove[j].ReqId == SReqid) {
                        oPropDetailsRemove.push(sPrtyDetailsRemove[j]);
                    }
                }
                that.getView().getModel("sQtrRqListNew").setData(oPropDetailsRemove);
                ReqStatus = oPropDetailsRemove[0].ReqStatus;
                PropertyIdAt = oPropDetailsRemove[0].PropertyId;
                sap.ui.core.BusyIndicator.hide();

            },

            _fGetAttachSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();

                sAttachDetails = new JSONModel();
                that.getView().setModel(sAttachDetails, "sAttachDetails");
                that.getView().getModel("sAttachDetails").setData(oData.results);
                BankQtrDetails.setProperty("/minDateMonthYr", new Date());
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
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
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
                var oSelStatus = that.getView().byId("idcomStatus").getSelectedKey();
                var oSelStatuslength = oSelStatus.length;
                odateFrom = that.getView().byId("idDPFrom").getValue();
                odateTo = that.getView().byId("idDPTo").getValue();

                var odateFrom1 = new Date(odateFrom);
                var odateTo1 = new Date(odateTo);

                var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                var odateTo2 = oFormatDate1.format(odateTo1);
                var odateFrom2 = oFormatDate1.format(odateFrom1);


                if (odateFrom != "" && odateTo != "") {

                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.EQ, odateFrom2));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.EQ, odateTo2));

                    if (oSelStatus[0] !== "" && oSelStatuslength === 1) {
                        aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 2) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 3) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])));
                    }

                    var oBackEndModel = that.getOwnerComponent().getModel();
                    oBackEndModel.read("/StaffQuaterRequestSet()", {
                        filters: aFiltersNew,
                        success: (that.fgetStaffQuarterRequestSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    sap.m.MessageBox.warning("Please select From and To Dates");
                    return;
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
            },
            onPressReqID: function () {
                sap.ui.core.BusyIndicator.hide();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("");
                sap.ui.core.BusyIndicator.hide();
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



            handledownloadTemplate1: function () {

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();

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

            handledownloadTemplate: function () {
                if (ReqStatus == "LOCKED") {
                    // var oBackEndModel = this.getOwnerComponent().getModel();
                    // var aFiltersReq = [];
                    // aFiltersReq.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    // aFiltersReq.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, SReqid));

                    // //Displaying Header details
                    // oBackEndModel.read("/AttachSet()", {
                    //     filters: aFiltersReq,
                    //     success: (that._fGetAttachSuccess),
                    //     error: (that._fBackEndInvocationError)
                    // });
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var oServiceURL = oBackEndModel.sServiceUrl;
                    FlatNumberAt = this.getView().byId("idFlatNo").getValue();
                    var sSource = oServiceURL + "/AllotmentLetterSet(ReqId='" + SReqid + "',Pernr='" + sPernr + "',PropertyId='" + PropertyIdAt + "',FlatNumber='" + FlatNumberAt + "')/$value";
                    window.open(sSource);
                }
                else {
                    that.handledownloadTemplate1();
                }
            },

            onSelRow: function (oEvent) {

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getModel("sQtrRqListNew").getData();

                if (btnsDisplayRowCnt.length == 0) {
                    that.getView().getModel("sSelFlatDetails").setData({});
                } else if (btnsDisplayRowCnt.length > 1) {
                    sap.m.MessageBox.warning("Please select only one record");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    that.getView().getModel("sSelFlatDetails").setData({});
                    return;
                } else if (btnsDisplayRowCnt.length == 1) {

                    var sProperties = [];
                    for (var q = 0; q < btnsDisplayRowCnt.length; q++) {
                        sProperties.push(myTableRows[btnsDisplayRowCnt[q]]);

                    }


                    that.getView().getModel("sSelFlatDetails").setData(sProperties[0]);

                }
            },
            onPressSndOfAcpt: function () {

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getRows();
                sReqStatus = that.getView().getModel("BankQtrDetails").getProperty("/Status"),
                    sReqComments = that.getView().getModel("BankQtrDetails").getProperty("/Comments");

                if (btnsDisplayRowCnt.length == 0) {
                    sap.m.MessageBox.error("Please select at least one Flat");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    return;
                }

                if (sReqStatus == "" || sReqStatus == undefined) {
                    sap.m.MessageBox.error("Please select Status of Flat");
                    return;
                }

                var newsSelFlatDtls = that.getView().getModel("sSelFlatDetails").getData();
                newsSelFlatDtls.ReqStatus = sReqStatus;
                newsSelFlatDtls.RequestToAttach = sAttachment;

                var finalPayload = that.getView().getModel("sSelFlatDetails").getData();

                var otoday = new Date();

                finalPayload.Comments = sReqComments;
                if (finalPayload.CurrentApprovalLevel == 1) {
                    finalPayload.Approver1Comment = sReqComments;
                    finalPayload.Approver1Date = otoday;
                } else if (finalPayload.CurrentApprovalLevel == 2) {
                    finalPayload.Approver2Comment = sReqComments;
                    finalPayload.Approver2Date = otoday;
                } else if (finalPayload.CurrentApprovalLevel == 3) {
                    finalPayload.Approver3Comment = sReqComments;
                    finalPayload.Approver3Date = otoday;
                }


                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/StaffQuaterRequestSet", finalPayload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });


            },
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request '" + sReqStatus + "' successfully", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                                oRouter.navTo("AdminRequestBankQuarter", {
                                    sPernr: sPernr
                                });
                            }
                        }
                    });


                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            onReqStatusChange: function (oEvent) {
                var oSelReqStatus = oEvent.getParameters("value").value;
                if (oSelReqStatus == 'APPROVED') {
                    that.getView().byId("idBtnSubmit").setText("Send Offer to Accept");
                } else {
                    that.getView().byId("idBtnSubmit").setText("Submit");
                }
            },
            handleValueChange: function (oEvent) {

                var today = new Date();
                var dd = today.getDate();
                var mm = today.getMonth() + 1; //January is 0!
                var yyyy = today.getFullYear();
                var hour = today.getHours();
                var Minutes = today.getMinutes();
                var Seconds = today.getSeconds();
                var Time = (dd + '.' + mm + '.' + yyyy + ' ' + hour + ':' + Minutes + ':' + Seconds);


                var oFileToRead = oEvent.getParameters().files["0"];
                var reader = new FileReader();

                reader.onload = function (readerEvt) {
                    var binaryString;
                    if (!readerEvt) {
                        binaryString = reader.content;
                    } else {
                        binaryString = readerEvt.target.result;
                    }
                    var base64 = btoa(binaryString);

                    var otoday = new Date();
                    var ohrs = otoday.getHours();

                    var omin = otoday.getMinutes();

                    var osec = otoday.getSeconds();

                    var otime = "PT" + ohrs + "H" + omin + "M" + osec + "S";


                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oFormatDateTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "HHmmss",
                    });
                    var otoday1 = oFormatDate.format(otoday);
                    var otodayTime = oFormatDateTime.format(otoday);

                    var xfdata = {
                        FileName: (oFileToRead.name).toString(),
                        MimeType: (oFileToRead.type).toString(),
                        Value: base64,
                        ReqId: SReqid,
                        Pernr: rPernr,
                        FileType: "APPROVER",
                        CreateDate: otoday,
                        CreateTime: otime,
                        Uri: ""
                    };

                    sAttachment.push(xfdata);

                };
                reader.readAsBinaryString(oFileToRead);
            },

            handleTypeMissmatch: function (oEvent) {
                var aFileTypes = oEvent.getSource().getFileType();
                aFileTypes.map(function (sType) {
                    return "*." + sType;
                });
                MessageToast.show("The file type *." + oEvent.getParameter("fileType") +
                    " is not supported. Choose one of the following types: " +
                    aFileTypes.join(", "));
            },
            onFlatValueHelp: function (oEvent) {

                var oPropId = that.getView().getModel("sSelFlatDetails").getProperty("/PropertyId");
                if (oPropId == "" || oPropId == undefined) {
                    sap.m.MessageBox.warning("Please select any Flat");
                    return;
                }

                this.oValueHelpModel = this.getOwnerComponent().getModel();
                this._oValueHelpDialog = sap.ui.xmlfragment("Frag",
                    "zbankfappr.Fragment.AddFlatNo",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);


                if (this._oValueHelpDialog) {
                    this._oValueHelpDialog.open();
                }

                this.onSearchFlat();


            },

            fnCancelFlat: function () {
                if (this._oValueHelpDialog) {
                    this._oValueHelpDialog.destroy();
                }
            },

            onConfirmFlat: function (oEvent) {

                that.getView().getModel("sSelFlatDetails").setProperty("/FlatNumber", oEvent.getSource().getCells()[1].getText());
                that.getView().getModel("sSelFlatDetails").setProperty("/TypeOfFlat", oEvent.getSource().getCells()[2].getText());
                that.getView().getModel("sSelFlatDetails").setProperty("/FlatArea", oEvent.getSource().getCells()[3].getText());
                that.getView().getModel("sSelFlatDetails").setProperty("/FlatItems", oEvent.getSource().getCells()[4].getText());
                that.getView().getModel("sSelFlatDetails").setProperty("/AddressOfFlat", oEvent.getSource().getCells()[5].getText());
                that.getView().getModel("sSelFlatDetails").setProperty("/WithParkingArea", oEvent.getSource().getCells()[6].getText());

                if (this._oValueHelpDialog) {
                    this._oValueHelpDialog.destroy();
                }
            },
            onSearchFlat: function (oEvent) {
                sap.ui.core.BusyIndicator.show();


                var aFilter = [];
                var oPropIdNew = that.getView().getModel("sSelFlatDetails").getProperty("/PropertyId");
                var oEligibleCadre = that.getView().getModel("sSelFlatDetails").getProperty("/EmpSubgroup");
                aFilter.push(new Filter("PropertyId", FilterOperator.EQ, oPropIdNew));
                aFilter.push(new Filter("EligibleCadre", FilterOperator.EQ, oEligibleCadre));
                that.getView().getModel().read("/FlatSet", {
                    filters: aFilter,
                    success: function (oData) {

                        if (oData.results.length >= 0) {
                            var oModelFlat = new sap.ui.model.json.JSONModel();
                            that.getView().setModel(oModelFlat, "oModelFlat");
                            oModelFlat.setData(oData.results);
                            oModelFlat.updateBindings();
                            oModelFlat.refresh();
                            sap.ui.core.BusyIndicator.hide();
                        }

                    },
                    error: (that._fBackEndInvocationError)
                });
            },
        });
    });
