sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankqf/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    // "zbankqfuarter/model/formatter",

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, MessageToast, formatter) {
        "use strict";
        var that, BnkQtrHeaderMDl, sPernr, sVacateReqDetails, sOthersPernr, SReqid, sState, sPrtyDetails, sREQUESTOR, oDownsReqId, sCity, sState, oBackEndModel, VacateQtrDetails, oAccRej, sAttachment, sProperties, SReqidAttach;

        return Controller.extend("zbankqf.controller.RequestVacateQuarter", {
            // f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("RequestVacateQuarter").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sPernr = oArgs.sPernr;

                VacateQtrDetails = new JSONModel();
                this.getView().setModel(VacateQtrDetails, "VacateQtrDetails");


                sVacateReqDetails = new JSONModel([]);
                that.getView().setModel(sVacateReqDetails, "sVacateReqDetails");


                this.getView().byId("idBtnsubmit").setEnabled(false);

                this.getData();
            },

            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();

                // if (sPreviousHash !== undefined) {
                //     history.go(-1);
                // } else {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("HomeBankQuarter", true);
                // }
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
                oBackEndModel.read("/HeaderSet(Reqid='" + SReqid + "',Pernr='" + sPernr + "')", {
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
                that.getView().getModel("oGlobalModel").setProperty("/Pernr", sPernr);
                that.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", sOthersPernr);

                // oBackEndModel = that.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show();
                var aFiltersRequ = [];
                aFiltersRequ.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                aFiltersRequ.push(new sap.ui.model.Filter("Reqid_V", sap.ui.model.FilterOperator.EQ, ''));
                oBackEndModel.read("/VacateQuarterSet()", {
                    filters: aFiltersRequ,
                    success: (that._fGetReqDtlsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },


            _fGetReqDtlsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("VacateQtrDetails").setData(oData.results[0]);
                // that.getView().byId("idDateLeave").setValue("");

                oBackEndModel.callFunction("/VacateReqHistory", {
                    method: "GET",
                    urlParameters: {
                        Pernr: sPernr,
                    },
                    success: (that._fGetVacateReqDtlsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },


            _fGetVacateReqDtlsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("sVacateReqDetails").setData(oData.results);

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
                        "zbankqf.Fragment.SwitchUserCase", this);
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
                oBackEndModel = this.getOwnerComponent().getModel();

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
            onGo: function () {
                sap.ui.core.BusyIndicator.show();
                var oSelCity = that.getView().byId("idcomCity").getSelectedKey();
                var oSelState = that.getView().byId("idcomState").getSelectedKey();
                if (oSelCity != "" && oSelState != "") {
                    this.getView().byId("idsmfPropList").setVisible(true);
                    this.getView().byId("idsmfdsclmr").setVisible(true);
                    this.getView().byId("idBtnsubmit").setEnabled(true);
                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    aFiltersNew.push(new sap.ui.model.Filter("State", sap.ui.model.FilterOperator.EQ, oSelState));
                    aFiltersNew.push(new sap.ui.model.Filter("City", sap.ui.model.FilterOperator.EQ, oSelCity));
                    oBackEndModel = that.getOwnerComponent().getModel();
                    oBackEndModel.read("/PropertydetailsSet()", {
                        filters: aFiltersNew,
                        success: (that.fgetPropertySuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    this.getView().byId("idsmfPropList").setVisible(false);
                    this.getView().byId("idsmfdsclmr").setVisible(false);
                    this.getView().byId("idBtnsubmit").setEnabled(false);
                    sap.m.MessageBox.success("Please select both State and City");
                    return;
                }

            },
            onSelState: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var sState = oEvent.getParameters().newValue;
                that.getView().byId("idcomCity").setSelectedKey("");
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("State", sap.ui.model.FilterOperator.EQ, sState));
                oBackEndModel = that.getOwnerComponent().getModel();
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
            fgetPropertySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("sPrtyDetails").setData(oData.results);
                var ocrmTbl = that.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                ocrmTbl.removeSelectionInterval(0, tblRowscount);
            },
            onChangeVacateDate: function (oEvent) {
                var sVacateDate = this.getView().byId("idDateLeave").getDateValue();
                if (sVacateDate != "") {
                    this.getView().byId("idBtnsubmit").setEnabled(true);
                }
            },

            //Date format
            dateForSap: function (exFormatDate) {
                if (exFormatDate !== undefined) {
                    var inDate = new Date(exFormatDate)
                    if (inDate.getFullYear() !== 1970) {

                        var tdDt = new Date(inDate);
                        var h = tdDt.getUTCHours();
                        var min = tdDt.getUTCMinutes() + 1;
                        var sec = tdDt.getUTCSeconds() + 1;

                        var uDtYyyy = '';
                        var year = '';
                        var mth = '';
                        var day = '';
                        var month = '';
                        var fDay = '';
                        year = tdDt.getFullYear();
                        mth = tdDt.getMonth();
                        day = tdDt.getDate();

                        if (mth < 10) {
                            month = (+(mth) + 1);
                            if (month < 10) {
                                month = "0" + month;
                            }
                        } else
                            month = "" + (+(mth) + 1);
                        if (day < 10)
                            fDay = '0' + day;
                        else
                            fDay = "" + day;
                        uDtYyyy = year + "-" + month + "-" + fDay;

                        var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                        return outDate;
                    }
                }
            },

            _onSubmitBtnPress: function () {

                // var oVacateDate = this.getView().getModel("VacateQtrDetails").getProperty("/VacateDate");
                var oVacateDate = this.getView().byId("idDateLeave").getDateValue();

                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                SReqid = "VSQ" + oDatTime + sPernr;
                // var otoday = new Date();
                // var ohrs = otoday.getHours();

                // var omin = otoday.getMinutes();

                // var osec = otoday.getSeconds();

                // var otime = "PT" + ohrs + "H" + omin + "M" + osec + "S";


                // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "yyyyMMdd",
                // });
                // var oFormatDateTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "HHmmss",
                // });
                // var otoday1 = oFormatDate.format(otoday);
                // var otodayTime = oFormatDateTime.format(otoday);


                if (oVacateDate === "" || oVacateDate === null || oVacateDate === undefined) {
                    sap.m.MessageBox.success("Please select Vacate Date");
                    return;
                }
                this.getView().getModel("VacateQtrDetails").setProperty("/Reqid_V", SReqid);
                // this.getView().getModel("VacateQtrDetails").setProperty("/ReqDate", otoday);
                // this.getView().getModel("VacateQtrDetails").setProperty("/ReqTime", otime);
                this.getView().getModel("VacateQtrDetails").setProperty("/ReqStatus", 'OPEN');

                var oVacateModel = this.getView().getModel("VacateQtrDetails").getData();

                oVacateModel.VacateDate = this.dateForSap(oVacateModel.VacateDate);

                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/VacateQuarterSet", oVacateModel, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });
            },

            onClear: function () {

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Vacate Request submitted successfully");
                    // this.getView().getModel("VacateQtrDetails").setProperty("/VacateDate", "");
                    this.getView().byId("idDateLeave").setDateValue(null);
                    this.getView().byId("idComment").setValue("");
                    // this.getView().getModel("VacateQtrDetails").setProperty("/Comment", "");
                    this.getData();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            validatePersonalDetailsFormFields: function () {
                var oProjForm = this.getView().byId("perDtlsForm"),
                    isFormValid = true;
                var oProjFormContents = oProjForm.getContent();
                isFormValid = this.validateFormRequiredFields(oProjFormContents);
                return isFormValid;
            },
            handleUploadComplete: function (oEvent) {
                var sResponse = oEvent.getParameter("response"),
                    iHttpStatusCode = parseInt(/\d{3}/.exec(sResponse)[0]),
                    sMessage;

                if (sResponse) {
                    sMessage = iHttpStatusCode === 200 ? sResponse + " (Upload Success)" : sResponse + " (Upload Error)";
                    MessageToast.show(sMessage);
                }
            },
            handledownload: function (oEvent) {
                oDownsReqId = oEvent.getSource().getParent().mAggregations.cells[0].mProperties.text;
                sREQUESTOR = 'REQUESTOR';

                oBackEndModel.read("/AttachSet(ReqId='" + oDownsReqId + "',FileType='" + sREQUESTOR + "')", {
                    success: (that._fGetAttachSuccess),
                    error: (that._fBackEndInvocationError)
                });


            },

            _fGetAttachSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.FileName !== "") {
                    var oServiceURL = oBackEndModel.sServiceUrl;
                    var sSource = oServiceURL + "/AttachSet(ReqId='" + oDownsReqId + "',FileType='" + sREQUESTOR + "')/$value";
                    window.open(sSource);
                } else {
                    sap.m.MessageBox.success("Request does not have any attachment");
                    return;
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


                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);
                    SReqidAttach = "SQ" + oDatTime + sPernr;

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
                        ReqId: SReqidAttach,
                        Pernr: sPernr,
                        FileType: "REQUESTOR",
                        CreateDate: otoday,
                        CreateTime: otime,
                        Uri: ""
                    };


                    sAttachment.push(xfdata);

                    // that.PfcMDL.Expense[index].Attach = xfdata;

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

            onChangeAttachDeclairation: function (oEvent) {
                var oSelValue = this.getView().getModel("BankQtrDetails").getProperty("/AttachDeclairation");
                if (oSelValue == true) {
                    this.getView().byId("idLblFileAttach").setVisible(true);
                    this.getView().byId("fileUploader").setVisible(true);
                } else {
                    this.getView().byId("idLblFileAttach").setVisible(false);
                    this.getView().byId("fileUploader").setVisible(false);
                }
            },
            onEditOrSubmit: function (oEvent) {
                var otext = oEvent.getSource().mProperties.text;
                oBackEndModel = this.getOwnerComponent().getModel();
                var osReqDetailsNew = [];
                var osReqDetails = that.getView().getModel("sReqDetails").getData();
                var oproperty = oEvent.getSource().getParent().mAggregations.cells[8].mProperties.text;
                SReqid = oEvent.getSource().getParent().mAggregations.cells[0].mProperties.text;
                if (otext == "Submit") {
                    oAccRej = oEvent.getSource().getParent().mAggregations.cells[6].mProperties.selectedKey;
                    if (oAccRej == "") {
                        sap.m.MessageBox.success("Please select Accept/Reject in order to submit the workflow");
                        return;
                    } else {
                        // sap.ui.core.BusyIndicator.show();
                        // oBackEndModel.read("/RequestordetailsSet(Reqid='" + SReqid + "',Pernr='" + sPernr + "',Property_Id='" + oproperty + "')", {
                        //     success: (that._fGetReqDtlsSubmitPayloadSuccess),
                        //     error: (that._fBackEndInvocationError)
                        // });

                        for (var i = 0; i < osReqDetails.length; i++) {
                            if (osReqDetails[i].Reqid == SReqid && osReqDetails[i].Property_Id == oproperty) {
                                osReqDetailsNew.push(osReqDetails[i]);
                            }
                        }
                        var onewAccRej;
                        if (oAccRej == 'Accept') {
                            onewAccRej = 'Closed';
                        } else if (oAccRej == 'Reject') {
                            onewAccRej = 'Rejected';
                        }
                        osReqDetailsNew[0].Action = oAccRej;
                        osReqDetailsNew[0].ReqStatus = onewAccRej;
                        var oSubmitPayload = osReqDetailsNew[0];
                        sap.ui.core.BusyIndicator.show(0);

                        oBackEndModel.create(
                            "/RequestordetailsSet", oSubmitPayload, {
                            success: jQuery.proxy(that._fSubmitSuccess, that),
                            error: jQuery.proxy(that._fBackEndInvocationError, that)
                        });

                    }

                } else if (otext = "Edit") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    // sState = osReqDetails[0].State;
                    // sCity = osReqDetails[0].City;
                    oRouter.navTo("RequestEditBankQuarter", {
                        sPernr: sPernr,
                        SReqid: SReqid
                        // sState: sState,
                        // sCity: sCity


                    });
                }
            },
            // _fGetReqDtlsSubmitPayloadSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sReqpayloadDetails;
            //     sReqpayloadDetails = new JSONModel();
            //     that.getView().setModel(sReqpayloadDetails, "sReqpayloadDetails");
            //     that.getView().getModel("sReqpayloadDetails").setData(oData);
            //     that.getView().getModel("sReqpayloadDetails").setProperty("/Action", oAccRej)
            //     var oSubmitPayload = that.getView().getModel("sReqpayloadDetails").getData();
            //     sap.ui.core.BusyIndicator.show(0);

            //     oBackEndModel.create(
            //         "/RequestordetailsSet", oSubmitPayload, {
            //         success: jQuery.proxy(that._fSubmitSuccess, that),
            //         error: jQuery.proxy(that._fBackEndInvocationError, that)
            //     });

            // },
            _fSubmitSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request submitted successfully");

                    var aFiltersRequ = [];
                    aFiltersRequ.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/RequestordetailsSet()", {
                        filters: aFiltersRequ,
                        success: (that._fGetReqDtlsSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                    // that.getView().getModel("OptIBADetailsMDL").setData({});

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            onSelRow: function (oEvent) {

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getRows();
                //ocrmTbl.removeSelectionInterval(0, btnsDisplayRowCnt.length);

                if (btnsDisplayRowCnt.length >= 1) {

                    var sPropertiesNew = [];
                    for (var q = 0; q < btnsDisplayRowCnt.length; q++) {
                        sPropertiesNew.push(
                            myTableRows[btnsDisplayRowCnt[q]].mAggregations.cells[0].mProperties.text
                        );
                    }

                    var arr = sPropertiesNew;

                    var hasDuplicate = arr.some((val, i) => arr.indexOf(val) !== i);

                    if (hasDuplicate == true) {
                        sap.m.MessageBox.success("Please do not select more than one property in same society");
                        ocrmTbl.removeSelectionInterval(0, tblRowscount);
                        return;
                    }


                }

            },


        });
    });
