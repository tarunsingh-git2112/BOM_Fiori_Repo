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
        return Controller.extend("zasliabreq.controller.Loans", {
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
                                    icon: "sap-icon://close-command-field",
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
                                    icon: "sap-icon://open-command-field",
                                    visible: true,
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Loans').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oViewModel").getObject();
                window.open(obj.URI);
            },
           _fGetGlobalDataSuccess: function (oData) {

    sap.ui.core.BusyIndicator.hide();

    oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
        pattern: "dd.MM.yyyy"
    });

    that.getOwnerComponent("Loans")
        .getModel("oGlobalModel")
        .setData(oData);

    that.getOwnerComponent("Loans")
        .getModel("oGlobalModel")
        .setDefaultBindingMode("TwoWay");

    MainData = that.getOwnerComponent("Loans").getModel("oGlobalModel");

    const status = oData.Status;

    if (status === "R") {

        rejectModel.setData({
            rejectReason: oData.LoanLiability.results[0].ApproverComments.split("-")[1],
            date: oData.LoanLiability.results[0].ApproverComments.split("-")[0]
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
                            Screen: "LoanLiability",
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
            onInstructionPopup: function () {

                MessageBox.information('1.Account Numbers are to be provided for all the loans from BoM and other banks. \n 2. Loans repaid during the year and loans availed during the year are to be reported. \n 3. If additional repayments are made towards any loans, the same may be reported in the appropriate field. \n 4. In other liabilities: \n    a.All credit facilities where the officer is guarantor should be shown along with their updated balances. \n    b.Further, loans from friends / relatives should be reported along with the name and relationship with the lender under the description. \n 5. Along with the addition of fresh credit facilities, update the loan balances of existing loans shown in the previous year.', {
                    title: "Important Instructions"
                });

            },
            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                saveEvent = false;
                sap.ui.core.BusyIndicator.show();
                that = this;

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


                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='LoanLiability',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                var dropdownModelLoanLiability = new sap.ui.model.json.JSONModel();
                dropdownModelLoanLiability.setData([]);
                this.getView().setModel(dropdownModelLoanLiability, "dropdownModelLoanLiability");

                var dropdownModelType = new sap.ui.model.json.JSONModel();
                dropdownModelType.setData([]);
                this.getView().setModel(dropdownModelType, "dropdownModelType");


                var aFiltersLoanLbty = [];
                aFiltersLoanLbty.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LoanLiability"));
                aFiltersLoanLbty.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "LoanLiabilityType"));


                var aFiltersType = [];
                aFiltersType.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LoanLiability"));
                aFiltersType.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Type"));


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersLoanLbty,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelLoanLiability").setData(oData.results);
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

            onLoanTypeSelect: function () {
                var seleteditem = this.byId('idtypeLoan').getSelectedKey();
                if (seleteditem === "Loan from BOM" || seleteditem === "Loan from Other Bank(s)/FI(s)") {
                    this.byId('idLblLoanLia').setVisible(true);
                    this.byId('idLoanLiability').setVisible(true);
                    this.byId('idLblAccno').setVisible(true);
                    this.byId('idAccno').setVisible(true);
                    this.byId('idLblDesc').setVisible(false);
                    this.byId('iddesc').setVisible(false);
                    this.byId('iddesc').setValue("");
                    this.byId('idLblFacility').setVisible(false);
                    this.byId('idFacility').setVisible(false);
                    this.byId('idFacility').setValue("");
                    this.byId('idLblBorro').setVisible(false);
                    this.byId('idBorrower').setVisible(false);
                    this.byId('idBorrower').setValue("");
                    this.byId('idLblSanAmt').setVisible(true);
                    this.byId('idSanctAmt').setVisible(true);
                    this.byId('idLblOutBal').setVisible(true);
                    this.byId('idOutbal').setVisible(true);
                    this.byId('idLblAmtPaid').setVisible(true);
                    this.byId('idAmtPaid').setVisible(true);
                    this.byId('idLblAddRepay').setVisible(true);
                    this.byId('idAddRepay').setVisible(true);


                }
                else if (seleteditem === "Other Liability") {
                    this.byId('idLblLoanLia').setVisible(false);
                    this.byId('idLoanLiability').setVisible(false);
                    this.byId('idLoanLiability').setSelectedKey("");
                    this.byId('idLblAccno').setVisible(false);
                    this.byId('idAccno').setVisible(false);
                    this.byId('idAccno').setValue("");
                    this.byId('idLblDesc').setVisible(true);
                    this.byId('iddesc').setVisible(true);
                    this.byId('idLblFacility').setVisible(false);
                    this.byId('idFacility').setVisible(false);
                    this.byId('idFacility').setValue("");
                    this.byId('idLblBorro').setVisible(false);
                    this.byId('idBorrower').setVisible(false);
                    this.byId('idBorrower').setValue("");
                    this.byId('idLblSanAmt').setVisible(true);
                    this.byId('idSanctAmt').setVisible(true);
                    this.byId('idLblOutBal').setVisible(true);
                    this.byId('idOutbal').setVisible(true);
                    this.byId('idLblAmtPaid').setVisible(true);
                    this.byId('idAmtPaid').setVisible(true);
                    this.byId('idLblAddRepay').setVisible(true);
                    this.byId('idAddRepay').setVisible(true);
                }
                else if (seleteditem === "Guarantor to a Loan") {
                    this.byId('idLblLoanLia').setVisible(false);
                    this.byId('idLoanLiability').setVisible(false);
                    this.byId('idLoanLiability').setSelectedKey("");
                    this.byId('idLblAccno').setVisible(false);
                    this.byId('idAccno').setVisible(false);
                    this.byId('idAccno').setValue("");
                    this.byId('idLblDesc').setVisible(false);
                    this.byId('iddesc').setVisible(false);
                    this.byId('iddesc').setValue("");
                    this.byId('idLblFacility').setVisible(true);
                    this.byId('idFacility').setVisible(true);
                    this.byId('idLblBorro').setVisible(true);
                    this.byId('idBorrower').setVisible(true);
                    this.byId('idLblSanAmt').setVisible(true);
                    this.byId('idSanctAmt').setVisible(true);
                    this.byId('idLblOutBal').setVisible(true);
                    this.byId('idOutbal').setVisible(true);
                    this.byId('idLblAmtPaid').setVisible(false); //SOC PD 11th aug
                    this.byId('idAmtPaid').setVisible(false); //SOC PD 11th aug
                    this.byId('idLblAddRepay').setVisible(false);
                    this.byId('idAddRepay').setVisible(false);
                    this.byId('idAddRepay').setValue("");
                }
            },

            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='LoanLiability',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "LoanLiability"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oViewModel").setData(oData);
                oViewModel.refresh();
                oViewModel.updateBindings()
                MainData = that.getView().getModel("oViewModel");

            },


            onPressAdd: function () {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (this.byId('idLoanLiability').getVisible() === true &&
                    (this.byId('idLoanLiability').getSelectedKey() === "" ||
                        this.byId('idAccno').getValue() === "" ||
                        this.byId('idAddRepay').getValue() === "" ||
                        this.byId('idSanctAmt').getValue() === "" ||
                        this.byId('idOutbal').getValue() === "" ||
                        this.byId('idAmtPaid').getValue() === "")) {
                    sap.m.MessageToast.show("Enter all mandatory fields");
                }
                else if (this.byId('iddesc').getVisible() === true &&
                    (this.byId('iddesc').getValue() === "" ||
                        this.byId('idAddRepay').getValue() === "" ||
                        this.byId('idSanctAmt').getValue() === "" ||
                        this.byId('idOutbal').getValue() === "" ||
                        this.byId('idAmtPaid').getValue() === "")) {
                    sap.m.MessageToast.show("Enter all mandatory fields");
                }

                else if (this.byId('idFacility').getVisible() === true &&
                    (this.byId('idFacility').getValue() === "" ||
                        this.byId('idBorrower').getValue() === "" ||
                        this.byId('idSanctAmt').getValue() === "" ||
                        this.byId('idOutbal').getValue() === ""
                        // ||
                        //     this.byId('idAmtPaid').getValue() === "" SOC PD 11th aug
                    )) {
                    sap.m.MessageToast.show("Enter all mandatory fields");
                }

                else {
                    oViewModel.oData.LoanLiability.results.push({
                        Type: this.byId('idtypeLoan').getSelectedKey(),
                        LoanLiabilityType: this.byId('idLoanLiability').getSelectedKey(),
                        AccountNo: this.byId('idAccno').getValue(),
                        Description: this.byId('iddesc').getValue(),
                        SanctionedAmount: this.byId('idSanctAmt').getValue(),
                        FacilitiesOfficer: this.byId('idFacility').getValue(),
                        ActualBorrower: this.byId('idBorrower').getValue(),
                        OutstandingBalance: this.byId('idOutbal').getValue(),
                        LoanAmountPaid: this.byId('idAmtPaid').getValue(),
                        AdditionalRepayment: this.byId('idAddRepay').getValue(),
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

            },

            onPressUpdate: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (this.byId('idLoanLiability').getVisible() === true &&
                    (this.byId('idLoanLiability').getSelectedKey() === "" ||
                        this.byId('idAccno').getValue() === "" ||
                        this.byId('idAddRepay').getValue() === "" ||
                        this.byId('idSanctAmt').getValue() === "" ||
                        this.byId('idOutbal').getValue() === "" ||
                        this.byId('idAmtPaid').getValue() === "")) {
                    sap.m.MessageToast.show("Enter all mandatory fields");
                }
                else if (this.byId('iddesc').getVisible() === true &&
                    (this.byId('iddesc').getValue() === "" ||
                        this.byId('idAddRepay').getValue() === "" ||
                        this.byId('idSanctAmt').getValue() === "" ||
                        this.byId('idOutbal').getValue() === "" ||
                        this.byId('idAmtPaid').getValue() === "")) {
                    sap.m.MessageToast.show("Enter all mandatory fields");
                }

                else if (this.byId('idFacility').getVisible() === true &&
                    (this.byId('idFacility').getValue() === "" ||
                        this.byId('idBorrower').getValue() === "" ||
                        this.byId('idSanctAmt').getValue() === "" ||
                        this.byId('idOutbal').getValue() === ""
                        // ||
                        //     this.byId('idAmtPaid').getValue() === "" SOC PD 11th aug

                    )) {
                    sap.m.MessageToast.show("Enter all mandatory fields");
                }

                else {

                    oViewModel.oData.LoanLiability.results[slectedRowIndex].Type = this.byId('idtypeLoan').getSelectedKey();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].LoanLiabilityType = this.byId('idLoanLiability').getSelectedKey();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].AccountNo = this.byId('idAccno').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].Description = this.byId('iddesc').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].FacilitiesOfficer = this.byId('idFacility').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].ActualBorrower = this.byId('idBorrower').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].SanctionedAmount = this.byId('idSanctAmt').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].OutstandingBalance = this.byId('idOutbal').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].LoanAmountPaid = this.byId('idAmtPaid').getValue();
                    oViewModel.oData.LoanLiability.results[slectedRowIndex].AdditionalRepayment = this.byId('idAddRepay').getValue();

                    oViewModel.refresh();
                    oViewModel.updateBindings()
                    this.resetForm();
                }
            },

            resetForm: function () {
                this.byId('idtypeLoan').setSelectedKey("");
                this.byId('idLoanLiability').setSelectedKey("");
                this.byId('idAccno').setValue("");
                this.byId('iddesc').setValue("");
                this.byId('idSanctAmt').setValue("");
                this.byId('idOutbal').setValue("");
                this.byId('idAmtPaid').setValue("");
                this.byId('idAddRepay').setValue("");
                this.byId('idFacility').setValue("");
                this.byId('idBorrower').setValue("");

            },

           onDeleteItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to delete");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    oViewModel.oData.LoanLiability.results.splice(slectedRowIndex, 1);
    oViewModel.refresh(true);

    slectedRowIndex = undefined;

    this.byId("idModifyBtn").setEnabled(false);
    this.byId("idDeleteItem").setEnabled(false);

    sap.m.MessageToast.show("Record deleted. Please save to confirm.");
},

          handleModifySelectedItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to Modify");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);
    oModle.setProperty("/editMode", true);

    const oData = oViewModel.oData.LoanLiability.results[slectedRowIndex];

    // ✅ Populate form from MODEL
    this.byId("idtypeLoan").setSelectedKey(oData.Type);
    this.byId("idLoanLiability").setSelectedKey(oData.LoanLiabilityType);
    this.byId("idAccno").setValue(oData.AccountNo);
    this.byId("iddesc").setValue(oData.Description);
    this.byId("idFacility").setValue(oData.FacilitiesOfficer);
    this.byId("idBorrower").setValue(oData.ActualBorrower);
    this.byId("idSanctAmt").setValue(oData.SanctionedAmount);
    this.byId("idOutbal").setValue(oData.OutstandingBalance);
    this.byId("idAmtPaid").setValue(oData.LoanAmountPaid);
    this.byId("idAddRepay").setValue(oData.AdditionalRepayment);

    // ✅ Visibility logic
    this.onLoanTypeSelect();

    // ✅ Buttons
    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},
         OnPressCancel: function () {
    const oView = this.getView();
    const oAddBtn     = oView.byId("idAddBtn");
    const oUpdateBtn  = oView.byId("idUpdateBtn");
    const oCancelBtn  = oView.byId("idCancelBtn");
    const oModifyBtn  = this.byId("idModifyBtn");
    const oDeleteItem = this.byId("idDeleteItem");
    const oTable      = oView.byId("idTable");
    if (oAddBtn)     oAddBtn.setVisible(true);
    if (oUpdateBtn)  oUpdateBtn.setVisible(false);
    if (oCancelBtn)  oCancelBtn.setVisible(false);
    if (oModifyBtn)  oModifyBtn.setEnabled(false);
    if (oDeleteItem) oDeleteItem.setEnabled(false);
    if (oTable) oTable.removeSelections(true);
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

                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 

                    for (var i = 0; i < MainData.oData.LoanLiability.results.length; i++) {


                        if (MainData.oData.LoanLiability.results[i].SanctionedAmount === "") {
                            MainData.oData.LoanLiability.results[i].SanctionedAmount = null;
                        }
                        if (MainData.oData.LoanLiability.results[i].OutstandingBalance === "") {
                            MainData.oData.LoanLiability.results[i].OutstandingBalance = null;
                        }
                        if (MainData.oData.LoanLiability.results[i].LoanAmountPaid === "") {
                            MainData.oData.LoanLiability.results[i].LoanAmountPaid = null;
                        }
                        if (MainData.oData.LoanLiability.results[i].AdditionalRepayment === "") {
                            MainData.oData.LoanLiability.results[i].AdditionalRepayment = null;
                        }
                    }

                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "LoanLiability";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Family", {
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
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });

            },
            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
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
            onPressDep: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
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
