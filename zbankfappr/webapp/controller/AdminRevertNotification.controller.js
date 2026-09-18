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
        var that, BnkQtrHeaderMDl, sPernr, SNotifid, SReqid, sOthersPernr, sAttachDetails, sNotifDetails, SReqid, odateFrom, rPernr, sAttachment, odateTo, oBackEndModel, reqLevel, NotifDetails, sReqStatus, sReqComments, sReqpossDate;

        return Controller.extend("zbankfappr.controller.AdminRevertNotification", {
            f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminRevertNotification").attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sPernr = oArgs.sPernr;
                SNotifid = "";
                SReqid = "";

                sNotifDetails = new JSONModel([]);
                this.getView().setModel(sNotifDetails, "sNotifDetails");

                NotifDetails = new JSONModel([]);
                this.getView().setModel(NotifDetails, "NotifDetails");

                sAttachDetails = new JSONModel();
                that.getView().setModel(sAttachDetails, "sAttachDetails");
                this.getData();
            },

            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminNotification", {
                    sPernr: sPernr
                });
                // }
            },
            onEnterEmployeeID: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var newPernr = oEvent.getParameters().newValue;
                oBackEndModel = this.getOwnerComponent().getModel();

                oBackEndModel.read("/HeaderSet('" + newPernr + "')", {
                    success: (that._fGetPernrSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },
            _fGetPernrSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("NotifDetails").setData(oData);
            },
            getData: function () {
                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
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

            },

            _fGetAttachSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sAttachDetails;
                sAttachDetails = new JSONModel();
                that.getView().setModel(sAttachDetails, "sAttachDetails");
                that.getView().getModel("sAttachDetails").setData(oData.results);
                BankQtrDetails.setProperty("/minDateMonthYr", new Date());
                //  sAttachment.push(sAttachData);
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
                    // this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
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
                    aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, '16893'));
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
                    sap.m.MessageBox.success("Please select From and To Dates");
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
                    sap.m.MessageBox.success("Please select at least one Flat");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    return;
                }

                if (sDownData[1].FileName != "") {
                    var sREQUESTOR = 'APPROVER';
                    // var sReqidnew = 'SQ123';
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var oServiceURL = oBackEndModel.sServiceUrl;

                    window.open(sSource);
                } else {
                    sap.m.MessageBox.success("Request does not have any attachment");
                    return;
                }
            },

            handledownloadTemplate: function () {
                var sDownData = that.getView().getModel("sAttachDetails").getData();

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                // var myTableRows = ocrmTbl.getRows();
                if (btnsDisplayRowCnt.length == 0) {
                    sap.m.MessageBox.success("Please select at least one Flat");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    return;
                } else {
                    var oPropIdData = this.getView().getModel("sSelFlatDetails").getData();
                    var oPropId = oPropIdData.PropertyId;
                    var oFlatId = oPropIdData.FlatNumber;
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var oServiceURL = oBackEndModel.sServiceUrl;
                    var sSource = oServiceURL + "/AllotmentLetterSet(ReqId='" + SReqid + "',Pernr='" + sPernr + "',PropertyId='" + oPropId + "',FlatNumber='" + oFlatId + "')/$value";
                    window.open(sSource);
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
                    sap.m.MessageBox.success("Please select only one record");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    that.getView().getModel("sSelFlatDetails").setData({});
                    return;
                } else if (btnsDisplayRowCnt.length == 1) {

                    var sProperties = [];
                    for (var q = 0; q < btnsDisplayRowCnt.length; q++) {
                        sProperties.push(myTableRows[btnsDisplayRowCnt[q]]);
                      
                    }
                    if (sProperties[0].FlatNumber != "") {
                        sap.m.MessageBox.success("Please do not select approved flat");
                        ocrmTbl.removeSelectionInterval(0, tblRowscount);
                        that.getView().getModel("sSelFlatDetails").setData({});
                        return;
                    }

                    that.getView().getModel("sSelFlatDetails").setData(sProperties[0]);
                }
            },
            onPressSndOfAcpt: function () {

                var finalPayload = that.getView().getModel("NotifDetails").getData();
                var finalPayloadAttach = that.getView().getModel("sAttachDetails").getData();

                if (finalPayload.length == 0) {
                    sap.m.MessageBox.success("Please enter valid pernr");
                    return;
                }
                if (finalPayload.AdminComments == "" || finalPayload.AdminComments == undefined) {
                    sap.m.MessageBox.success("Please fill comments");
                    return;
                }

                if (finalPayload.EmailId == "" || finalPayload.EmailId == undefined) {
                    sap.m.MessageBox.success("Please fill Email ID");
                    return;
                }

                var otoday = new Date();
                var ohrs = otoday.getHours();
                var omin = otoday.getMinutes();
                var osec = otoday.getSeconds();
                var otime = "PT" + ohrs + "H" + omin + "M" + osec + "S";

                finalPayload.CreatedOn = otoday;
                finalPayload.CreatedAt = otime;
                finalPayload.FileContent = finalPayloadAttach.FileContent;
                finalPayload.FileName = finalPayloadAttach.FileName;
                finalPayload.Url = finalPayloadAttach.Url;
                finalPayload.MimeType = finalPayloadAttach.MimeType;

                var ofinalPayload = {
                    "NotifId": "",
                    "Pernr": finalPayload.Pernr,
                    "Name": finalPayload.Name,
                    "Zbranch": finalPayload.Branch,
                    "Zzone": finalPayload.Department,
                    "Zcadre": finalPayload.Cadre,
                    "NotifType": finalPayload.NotifType,
                    "EmailId": finalPayload.EmailId,
                    "AdminComments": finalPayload.AdminComments,
                    "Acknowledgement": "",
                    "FileContent": finalPayload.FileContent,
                    "MimeType": finalPayload.MimeType,
                    "FileName": finalPayload.FileName,
                    "Url": finalPayload.Url,
                    "CreatedOn": finalPayload.CreatedOn,
                    "CreatedAt": finalPayload.CreatedAt,
                    "CreatedBy": "",
                    "NotifStartDate": null,
                    "NotifEndDate": null

                };
                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/NotificationSet", ofinalPayload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });


            },
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Notification Reverted successfully");
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("AdminNotification", {
                        sPernr: sPernr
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
                    that.getView().getModel("sAttachDetails").setProperty("/FileContent", base64);
                    that.getView().getModel("sAttachDetails").setProperty("/MimeType", (oFileToRead.type).toString());
                    that.getView().getModel("sAttachDetails").setProperty("/FileName", (oFileToRead.name).toString());
                    that.getView().getModel("sAttachDetails").setProperty("/Url", "");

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
                    sap.m.MessageBox.success("Please select any Flat");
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


                if (this._oValueHelpDialog) {
                    this._oValueHelpDialog.destroy();
                }

            },
            onSearchFlat: function (oEvent) {
                sap.ui.core.BusyIndicator.show();


                var aFilter = [];
                var oPropIdNew = that.getView().getModel("sSelFlatDetails").getProperty("/PropertyId");
                aFilter.push(new Filter("PropertyId", FilterOperator.EQ, oPropIdNew));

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
