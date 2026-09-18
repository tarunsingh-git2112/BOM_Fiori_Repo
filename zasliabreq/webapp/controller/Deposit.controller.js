sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, MessageBox) {
        "use strict";
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sPernr, sReqId, FYBeg, FYEnd, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Deposit", {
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
                                    text: "Back",
                                    type: "Accept",
                                    id: "idBack",
                                    icon:"sap-icon://close-command-field",
                                    visible: true,
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject Reason",
                                    type: "Reject",
                                    visible: "{oModle>/rejected}",
                                    press: this.onPressRejectReason.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "{= ${oModle>/sEvent} === false ? 'Next' : 'Save and Next'}",
                                    type: "Accept",
                                    id: "idNext",
                                    icon:"sap-icon://open-command-field",
                                    visible: true,
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Deposit').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onPressRejectReason: function () {
                if (this.dialogFragment != undefined) {
                    this.dialogFragment.destroy();
                }

                //  if (!this.dialogFragment) {
                this.dialogFragment = sap.ui.xmlfragment("zasliabreq.fragments.RejectReason", this);
                sap.ui.getCore().byId("cancelBtn").attachPress(function () {
                    this.dialogFragment.close();
                    this.dialogFragment.destroy();
                }.bind(this));
                // }

                this.dialogFragment.attachAfterClose(function () {
                    this.destroy(); // view is destroyed as a video plays inside
                });
                this.dialogFragment.open();

            },

            onInstructionPopup: function () {

                MessageBox.information('1. All deposits - SB, TD, RD, PPF, NSC, VPF, NPS, KVP, Sukanya Samriddhi Yojana, and others including that are jointly held should be reported. \n 2. Updated balances should be reported as of 31st March. \n 3. In case of term deposits, interest accrued should not be shown as "Income from other source"', {
                    title: "Important Instructions"
                });

            },
            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oViewModel").getObject();
                window.open(obj.URI);
            },

            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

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
                        ftype1 = "image/jpg";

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
                            RequestId: sReqId,
                            Pernr: sPernr,
                            Screen: "Deposit",
                            FileName: fname.toString(),
                            MimeType: ftype1.toString(),
                            Value: base64

                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        oViewModel.oData.Attachment.results.push(xfdata);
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
            },
           _fGetGlobalDataSuccess: function (oData) {

    sap.ui.core.BusyIndicator.hide();

    oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
        pattern: "dd/MM/yyyy"
    });

    that.getOwnerComponent("Deposit")
        .getModel("oGlobalModel")
        .setData(oData);

    that.getOwnerComponent("Deposit")
        .getModel("oGlobalModel")
        .setDefaultBindingMode("TwoWay");

    MainData = that.getOwnerComponent("Deposit").getModel("oGlobalModel");

    if (oData.Deposit && oData.Deposit.results) {
        oData.Deposit.results.forEach(function (item) {
            if (item.OpeningDate) {
                item.OpeningDate = oFormatDate.format(
                    new Date(item.OpeningDate)
                );
            }
        });
    }

    const status = oData.Status;

    if (status === "R") {

        rejectModel.setData({
            rejectReason: oData.Deposit.results[0].ApproverComments.split("-")[1],
            date: oData.Deposit.results[0].ApproverComments.split("-")[0]
        });
        sap.ui.getCore().setModel(rejectModel, "rejectModel");

        that.getView().getModel("oModle").setProperty("/rejected", true);
        that.getView().getModel("oModle").setProperty("/setVisible", true);
        that.getView().getModel("oModle").setProperty("/setUnvisible", false);

        that.byId("idModifyBtn")?.setVisible(true);
        that.byId("idDeleteItem")?.setVisible(true);
    }

    else if (
        status === "S" ||
        status === "A" ||
        status === "A1" ||
        status === "A2"
    ) {

        that.getView().getModel("oModle").setProperty("/rejected", false);
        that.getView().getModel("oModle").setProperty("/setVisible", false);
        that.getView().getModel("oModle").setProperty("/setUnvisible", true);

        that.byId("idAddBtn")?.setVisible(false);
        that.byId("idUpdateBtn")?.setVisible(false);
        that.byId("idCancelBtn")?.setVisible(false);

        that.byId("idModifyBtn")?.setVisible(false);
        that.byId("idDeleteItem")?.setVisible(false);

        const oTable = that.byId("idTable");
        if (oTable) {
            oTable.setMode("None");
            oTable.removeSelections(true);
        }
    }

    else if (status === "D") {

        that.getView().getModel("oModle").setProperty("/rejected", false);
        that.getView().getModel("oModle").setProperty("/setVisible", true);
        that.getView().getModel("oModle").setProperty("/setUnvisible", false);

        that.byId("idModifyBtn")?.setVisible(true);
        that.byId("idDeleteItem")?.setVisible(true);
    }

    oViewModel = new sap.ui.model.json.JSONModel(MainData.oData);
    that.getView().setModel(oViewModel, "oViewModel");
    oViewModel.setDefaultBindingMode("TwoWay");
},
            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                saveEvent = false;
                sap.ui.core.BusyIndicator.show();
                that = this;

                this.getView().byId("idDate").setMinDate(new Date(1800, 1, 1));
                this.getView().byId("idDate").setMaxDate(new Date());

                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                sReqId = (oEvent.getParameter('arguments').sReqId).toString();
                FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                FYEnd = (oEvent.getParameter('arguments').sEndda).toString();

                //to handle visibility if Status is approved 
                oModle = new sap.ui.model.json.JSONModel();
                oModle.setData([]);
                this.getView().setModel(oModle, "oModle");
                oModle.setProperty("/sEvent", saveEvent);

                this.getView().getModel("oModle").setProperty("/setVisible", true);
                this.getView().getModel("oModle").setProperty("/setUnvisible", false);
                this.getView().getModel("oModle").setProperty("/rejected", false);

                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");



                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Deposit',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });


                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var dropdownModelType = new sap.ui.model.json.JSONModel();
                dropdownModelType.setData([]);
                this.getView().setModel(dropdownModelType, "dropdownModelType");


                var aFiltersSources = [];
                aFiltersSources.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Source"));
                aFiltersSources.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Source"));


                var aFiltersType = [];
                aFiltersType.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Deposit"));
                aFiltersType.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "DepositType"));


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersSources,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelSource").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });
                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersType,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelType").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


            },
            _fBackEndInvocationError: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },
            onSideNavigationSelect: function () {

                var selectedView = this.getView().byId("sideNavigation").getSelectedKey();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo(selectedView, {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Deposit',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Deposit"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.Deposit.results.length; i++) {

                    oData.Deposit.results[i].OpeningDate = oFormatDate.format(oData.Deposit.results[i].OpeningDate);
                }
                that.getView().getModel("oViewModel").setData(oData);
                oViewModel.refresh();
                oViewModel.updateBindings()
                MainData = that.getView().getModel("oViewModel");

            },
            onChangeDepMatured: function () {
                var seleteditem = this.byId('idMatDeposit').getSelectedKey();
                if (seleteditem === "Yes" || seleteditem === "yes" || seleteditem === "YES") {
                    this.byId('idLblAmtDepo').setVisible(true);
                    this.byId('idAmtDeposit').setVisible(true);
                    this.byId('idLblIncome').setVisible(true);
                    this.byId('idIncome').setVisible(true);
                }
                else {
                    this.byId('idLblAmtDepo').setVisible(false);
                    this.byId('idAmtDeposit').setVisible(false);
                    this.byId('idAmtDeposit').setValue("");
                    this.byId('idLblIncome').setVisible(false);
                    this.byId('idIncome').setVisible(false);
                    this.byId('idIncome').setValue("");
                }
            },

            onOthersSelect: function () {
                var seleteditem = this.byId('idDepType').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other" || seleteditem === "OTHERS" || seleteditem === "OTHER") {
                    this.byId('idothers').setVisible(true);
                }
                else {
                    this.byId('idothers').setVisible(false);
                }

            },

            onSourceFundSelect: function (oEvent) {

                var seleteditem = this.byId('idSource').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other" || seleteditem === "OTHERS" || seleteditem === "OTHER") {
                    this.byId('idotherFundsources').setVisible(true);
                }
                else {
                    this.byId('idotherFundsources').setVisible(false);
                }

            },

            onPressAdd: function () {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idAccNo').getValue() !== "" &&
                    this.byId('idDepType').getSelectedKey() !== "" &&

                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idBalance').getValue() !== "" &&
                    this.byId('idWhoDeposited').getValue() !== "" &&
                    this.byId('idROI').getValue() !== "" &&
                    this.byId('idselfjoint').getSelectedKey() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&

                    this.byId('idMatDeposit').getSelectedKey() !== ""

                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources value");
                    }
                    else if (this.byId('idAmtDeposit').getVisible() === true && (this.byId('idAmtDeposit').getValue() === "" || this.byId('idIncome').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Amount of Deposit Matured or Income from Deposit");
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of Funds");
                    }
                    else {
                        oViewModel.oData.Deposit.results.push({
                            AccountNumber: this.byId('idAccNo').getValue(),
                            DepositType: this.byId('idDepType').getSelectedKey().toLocaleUpperCase(),
                            OtherDeposit: this.byId('idothers').getValue(),
                            OpeningDate: oFormatDate.format(this.byId('idDate').getDateValue()),
                            BalanceDetails: this.byId('idBalance').getValue(),
                            DepositerDetails: this.byId('idWhoDeposited').getValue(),
                            IntrestRate: this.byId('idROI').getValue(),
                            DepositerSelfJointly: this.byId('idselfjoint').getSelectedKey(),
                            FundsSource: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            MaturedDeposits: this.byId('idMatDeposit').getSelectedKey().toLocaleUpperCase(),
                            MaturedAmount: this.byId('idAmtDeposit').getValue(),
                            IncomeOnMatured: this.byId('idIncome').getValue(),
                            Pernr: sPernr,
                            Begda: null,
                            Endda: null,
                            Seqno: null,
                            Status: "",
                            StatusText: "",
                            ApproverComments: "",
                            Waers: "INR"


                        });
                        oViewModel.refresh();
                        oViewModel.updateBindings()
                        this.resetForm();
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }

            },

            onPressUpdate: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idAccNo').getValue() !== "" &&
                    this.byId('idDepType').getSelectedKey() !== "" &&

                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idBalance').getValue() !== "" &&
                    this.byId('idWhoDeposited').getValue() !== "" &&
                    this.byId('idROI').getValue() !== "" &&
                    this.byId('idselfjoint').getSelectedKey() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&

                    this.byId('idMatDeposit').getSelectedKey() !== ""

                ) {

                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources value");
                    }
                    else if (this.byId('idAmtDeposit').getVisible() === true && (this.byId('idAmtDeposit').getValue() === "" || this.byId('idIncome').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Amount of Deposit Matured or Income from Deposit");
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of Funds");
                    }
                    else {
                        oViewModel.oData.Deposit.results[slectedRowIndex].AccountNumber = this.byId('idAccNo').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].DepositType = this.byId('idDepType').getSelectedKey().toLocaleUpperCase();
                        oViewModel.oData.Deposit.results[slectedRowIndex].OtherDeposit = this.byId('idothers').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].OpeningDate = oFormatDate.format(this.byId('idDate').getDateValue());
                        oViewModel.oData.Deposit.results[slectedRowIndex].BalanceDetails = this.byId('idBalance').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].DepositerDetails = this.byId('idWhoDeposited').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].IntrestRate = this.byId('idROI').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].DepositerSelfJointly = this.byId('idselfjoint').getSelectedKey();
                        oViewModel.oData.Deposit.results[slectedRowIndex].FundsSource = this.byId('idSource').getSelectedKey();
                        oViewModel.oData.Deposit.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].MaturedDeposits = this.byId('idMatDeposit').getSelectedKey().toLocaleUpperCase();
                        oViewModel.oData.Deposit.results[slectedRowIndex].MaturedAmount = this.byId('idAmtDeposit').getValue();
                        oViewModel.oData.Deposit.results[slectedRowIndex].IncomeOnMatured = this.byId('idIncome').getValue();

                        oViewModel.refresh();
                        oViewModel.updateBindings()
                        this.resetForm();
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
            },

            resetForm: function () {
                this.byId('idAccNo').setValue("");
                this.byId('idDepType').setSelectedKey("");
                this.byId('idothers').setValue("");
                this.byId('idDate').setValue("");
                this.byId('idBalance').setValue("");
                this.byId('idWhoDeposited').setValue("");
                this.byId('idROI').setValue("");
                this.byId('idselfjoint').setSelectedKey("");
                this.byId('idSource').setSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idotherFundsources').setVisible(false);
                this.byId('idMatDeposit').setSelectedKey("");
                this.byId('idAmtDeposit').setValue("");
                this.byId('idIncome').setValue("");
                this.byId('idAmtDeposit').setVisible(false);
                this.byId('idIncome').setVisible(false);


            },

         onDeleteItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to delete");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    oViewModel.oData.Deposit.results.splice(slectedRowIndex, 1);
    oViewModel.refresh(true);

    slectedRowIndex = undefined;

    this.byId("idModifyBtn").setEnabled(false);
    this.byId("idDeleteItem").setEnabled(false);

    sap.m.MessageToast.show("Record deleted. Please save to confirm.");
},

OnPressCancel: function () {
    const oView = this.getView();
    const oAddBtn       = oView.byId("idAddBtn");
    const oUpdateBtn    = oView.byId("idUpdateBtn");
    const oCancelBtn    = oView.byId("idCancelBtn");
    const oModifyBtn    = this.byId("idModifyBtn");     
    const oDeleteItem   = this.byId("idDeleteItem");
    const oTable        = oView.byId("idTable");
    if (oAddBtn)     oAddBtn.setVisible(true);
    if (oUpdateBtn)  oUpdateBtn.setVisible(false);
    if (oCancelBtn)  oCancelBtn.setVisible(false);
    if (oModifyBtn)  oModifyBtn.setEnabled(false);
    if (oDeleteItem) oDeleteItem.setEnabled(false);
    if (oTable)      oTable.removeSelections(true);
    this.resetForm();
},

           onTableRowSelect: function (oEvent) {

    const aPaths = oEvent.getSource().getSelectedContextPaths();
    if (!aPaths || aPaths.length === 0) {
        slectedRowIndex = undefined;
        return;
    }

    slectedRowIndex = parseInt(
        aPaths[0].split("/").pop(),
        10
    );

    this.byId("idModifyBtn").setEnabled(true);
    this.byId("idDeleteItem").setEnabled(true);
},

          handleModifySelectedItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to Modify");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);
    oModle.setProperty("/editMode", true);

    const oData = oViewModel.oData.Deposit.results[slectedRowIndex];

    // ✅ Populate form from model
    this.byId("idAccNo").setValue(oData.AccountNumber);
    this.byId("idDepType").setSelectedKey(oData.DepositType);
    this.byId("idothers").setValue(oData.OtherDeposit);
    this.byId("idDate").setValue(oData.OpeningDate);
    this.byId("idBalance").setValue(oData.BalanceDetails);
    this.byId("idWhoDeposited").setValue(oData.DepositerDetails);
    this.byId("idROI").setValue(oData.IntrestRate);
    this.byId("idselfjoint").setSelectedKey(oData.DepositerSelfJointly);
    this.byId("idSource").setSelectedKey(oData.FundsSource);
    this.byId("idotherFundsources").setValue(oData.OtherSource);
    this.byId("idMatDeposit").setSelectedKey(oData.MaturedDeposits);
    this.byId("idAmtDeposit").setValue(oData.MaturedAmount);
    this.byId("idIncome").setValue(oData.IncomeOnMatured);

    // ✅ Visibility logic
    this.onOthersSelect();
    this.onSourceFundSelect();
    this.onChangeDepMatured();

    // ✅ Buttons
    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},

            onDeleteFileItem: function (oEvent) {


                if (oViewModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oViewModel.oData.Attachment.results.length; i++) {
                        var attachFound = false;

                        if (oViewModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oViewModel.oData.Attachment.results.splice(i, 1);
                            saveEvent = true;
                            oModle.setProperty("/sEvent", saveEvent);

                        }

                    }
                }

                oViewModel.refresh();
                oViewModel.updateBindings()


            },

            onPressNext: function () {

                if (saveEvent === true) {

                    this.onChangeDepMatured();

                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 


                    for (var i = 0; i < MainData.oData.Deposit.results.length; i++) {
                        var dateParts = MainData.oData.Deposit.results[i].OpeningDate.split("/");
                        var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                        var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        var reqDate = oFormatDate.parse(formattedDate);
                        MainData.oData.Deposit.results[i].OpeningDate = new Date(reqDate);

                        // Passing Deposite in Capslog
                        var DepositeType = MainData.oData.Deposit.results[i].DepositType.toLocaleUpperCase();
                        MainData.oData.Deposit.results[i].DepositType = DepositeType;
                        // Passing DepositeType in Caps Log

                        var MaturedDeposits = MainData.oData.Deposit.results[i].MaturedDeposits.toLocaleUpperCase();
                        MainData.oData.Deposit.results[i].MaturedDeposits = MaturedDeposits;

                        if (MainData.oData.Deposit.results[i].MaturedDeposits === "No" || MainData.oData.Deposit.results[i].MaturedDeposits === "NO") {
                            MainData.oData.Deposit.results[i].MaturedAmount = null;
                            MainData.oData.Deposit.results[i].IncomeOnMatured = null;
                        }
                    }


                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Deposit";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Articles", {
                        sPernr: sPernr,
                        sReqId: sReqId,
                        sBegda: FYBeg,
                        sEndda: FYEnd
                    });
                }

            },

            _fGetSaveCallSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Data Saved Successfully as Draft");
                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                oRouter.navTo("Articles", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });

            },


            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Shares", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressMain: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressLand: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressVeh: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressIns: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressJew: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressShares: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Shares", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressArt: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Articles", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressCredit: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressLoans: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Loans", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressFamily: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressEar: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressSources: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressSumm: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Summary", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onBeforeRendering: function () {
                this.byId('idTable').setModel(oViewModel);
            }


        });
    });
