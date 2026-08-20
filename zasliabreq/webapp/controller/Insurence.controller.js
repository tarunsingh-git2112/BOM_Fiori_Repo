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
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, newRowData, saveEvent, oFormatDate, sPernr, sReqId, FYBeg, FYEnd, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Insurence", {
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
                this.getOwnerComponent().getRouter().getRoute('Insurence').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onInstructionPopup: function () {

                MessageBox.information('1. Premium paid through Salary should also be reported. \n\ 2. Premium paid during the year of new policy should be reported through "add" option and premium of existing policies should be reported through "modify" option. \n\ 3. Incase of no annual premium is paid then input 0 in the annual premium field.', {
                    title: "Important Instructions"
                });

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
                            Screen: "Insurance",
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
            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                saveEvent = false;
                sap.ui.core.BusyIndicator.show();
                that = this;

                this.getView().byId("idDate").setMinDate(new Date(1800, 1, 1));
                this.getView().byId("idDate").setMaxDate(new Date());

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


                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                sReqId = (oEvent.getParameter('arguments').sReqId).toString();
                FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                FYEnd = (oEvent.getParameter('arguments').sEndda).toString();


                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Insurance',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var dropdownModel = new sap.ui.model.json.JSONModel();
                dropdownModel.setData([]);
                this.getView().setModel(dropdownModel, "dropdownModel");

                var dropdownModeltype = new sap.ui.model.json.JSONModel();
                dropdownModeltype.setData([]);
                this.getView().setModel(dropdownModeltype, "dropdownModeltype");


                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var aFiltersSources = [];
                aFiltersSources.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Source"));
                aFiltersSources.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Source"));

                var aFiltersType = [];
                aFiltersType.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Insurance"));
                aFiltersType.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "InsurenceType"));



                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Insurance"));
                aFilters.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "PolicyMatured"));


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModel").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersType,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModeltype").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersSources,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelSource").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


            },

          _fGetGlobalDataSuccess: function (oData) {

    sap.ui.core.BusyIndicator.hide();

    oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
        pattern: "dd/MM/yyyy"
    });

    that.getOwnerComponent("Insurence")
        .getModel("oGlobalModel")
        .setData(oData);

    that.getOwnerComponent("Insurence")
        .getModel("oGlobalModel")
        .setDefaultBindingMode("TwoWay");

    MainData = that.getOwnerComponent("Insurence").getModel("oGlobalModel");

    if (oData.Insurance && oData.Insurance.results) {
        oData.Insurance.results.forEach(function (item) {
            if (item.InsurenceDate) {
                item.InsurenceDate = oFormatDate.format(
                    new Date(item.InsurenceDate)
                );
            }
        });
    }

    const status = oData.Status;

    if (status === "R") {

        rejectModel.setData({
            rejectReason: oData.Insurance.results[0].ApproverComments.split("-")[1],
            date: oData.Insurance.results[0].ApproverComments.split("-")[0]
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

        const oTable = that.byId("idInsurenceTable");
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

            calculateProfitLoss: function () {
                if (this.getView().byId("idmPrice").getValue() !== "" && this.getView().byId("idSellingPrice").getValue() !== "") {
                    var sp = Number(this.getView().byId("idSellingPrice").getValue());
                    var PurchaseVal = Number(this.getView().byId("idmPrice").getValue());
                    var ProfitLoss = Number(sp - PurchaseVal);
                    this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                }

            },

            resetForm: function () {
                this.byId('idDate').setValue("");
                this.byId('idtypeInc').setSelectedKey("");
                this.byId('idothers').setValue("");
                this.byId('idInsurence').setValue("");
                this.byId('idPolicy').setValue("");
                this.byId('idsumAss').setValue("");
                // this.byId('idClasification').setValue("");
                this.byId('idAnnual').setValue("");
                this.byId('idSource').setSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idotherFundsources').setVisible(false);
                this.byId('idMatured').setSelectedKey("");
                this.byId('idTotalSum').setValue("");
                this.byId('idTotalSum').setVisible(false);

            },

            onOthersSelect: function () {
                var seleteditem = this.byId('idtypeInc').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other" || seleteditem === "OTHERS" || seleteditem === "OTHER") {
                    this.byId('idothers').setVisible(true);
                }
                else {
                    this.byId('idothers').setVisible(false);
                }

            },

            onChangePolicyMatured: function () {
                var seleteditem = this.byId('idMatured').getSelectedKey();
                if (seleteditem === "Yes" || seleteditem === "yes") {
                    this.byId('idLblTotalSum').setVisible(true);
                    this.byId('idTotalSum').setVisible(true);

                }
                else {
                    this.byId('idLblTotalSum').setVisible(false);
                    this.byId('idTotalSum').setVisible(false);
                    this.byId('idTotalSum').setValue("");

                }

            },

            onPressAdd: function (oEvent) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idtypeInc').getSelectedKey() !== "" &&

                    this.byId('idInsurence').getValue() !== "" &&
                    this.byId('idPolicy').getValue() !== "" &&
                    this.byId('idsumAss').getValue() !== "" &&
                    //  this.byId('idClasification').getValue() !== "" &&
                    this.byId('idAnnual').getValue() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&

                    this.byId('idMatured').getSelectedKey() !== ""

                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other value");
                    }
                    else if (this.byId('idTotalSum').getVisible() === true && (this.byId('idTotalSum').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Total Sum Matured");
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                    }

                    else {

                        oViewModel.oData.Insurance.results.push({
                            InsurenceDate: oFormatDate.format(this.byId('idDate').getDateValue()),
                            InsurenceType: this.byId('idtypeInc').getSelectedKey().toLocaleUpperCase(),
                            OtherInsurance: this.byId('idothers').getValue(),
                            NameInsureCompany: this.byId('idInsurence').getValue(),
                            PolicyNumber: this.byId('idPolicy').getValue(),
                            SumAssured: this.byId('idsumAss').getValue(),
                            Clasification: "",
                            AnnualPremium: this.byId('idAnnual').getValue(),
                            FundingSource: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            PolicyMatured: this.byId('idMatured').getSelectedKey(),
                            TotalSum: this.byId('idTotalSum').getValue(),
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
                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idtypeInc').getSelectedKey() !== "" &&

                    this.byId('idInsurence').getValue() !== "" &&
                    this.byId('idPolicy').getValue() !== "" &&
                    this.byId('idsumAss').getValue() !== "" &&
                    // this.byId('idClasification').getValue() !== "" &&
                    this.byId('idAnnual').getValue() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&

                    this.byId('idMatured').getSelectedKey() !== ""

                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other value");
                    }
                    else if (this.byId('idTotalSum').getVisible() === true && (this.byId('idTotalSum').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Total Sum Matured");
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                    }

                    else {


                        oViewModel.oData.Insurance.results[slectedRowIndex].InsurenceDate = oFormatDate.format(this.byId('idDate').getDateValue());
                        oViewModel.oData.Insurance.results[slectedRowIndex].InsurenceType = this.byId('idtypeInc').getSelectedKey().toLocaleUpperCase();
                        oViewModel.oData.Insurance.results[slectedRowIndex].OtherInsurance = this.byId('idothers').getValue();
                        oViewModel.oData.Insurance.results[slectedRowIndex].NameInsureCompany = this.byId('idInsurence').getValue();
                        oViewModel.oData.Insurance.results[slectedRowIndex].PolicyNumber = this.byId('idPolicy').getValue();
                        oViewModel.oData.Insurance.results[slectedRowIndex].SumAssured = this.byId('idsumAss').getValue();
                        oViewModel.oData.Insurance.results[slectedRowIndex].Clasification = "";
                        oViewModel.oData.Insurance.results[slectedRowIndex].AnnualPremium = this.byId('idAnnual').getValue();
                        oViewModel.oData.Insurance.results[slectedRowIndex].FundingSource = this.byId('idSource').getSelectedKey();
                        oViewModel.oData.Insurance.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        oViewModel.oData.Insurance.results[slectedRowIndex].PolicyMatured = this.byId('idMatured').getSelectedKey();
                        oViewModel.oData.Insurance.results[slectedRowIndex].TotalSum = this.byId('idTotalSum').getValue();

                        oViewModel.refresh();
                        oViewModel.updateBindings();
                        this.resetForm();
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
            },


  onDeleteItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to delete");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    oViewModel.oData.Insurance.results.splice(slectedRowIndex, 1);
    oViewModel.refresh(true);

    slectedRowIndex = undefined;

    this.byId("idModifyBtn").setEnabled(false);
    this.byId("idDeleteItem").setEnabled(false);

    sap.m.MessageToast.show("Record deleted. Please save to confirm.");
},


handleModifyInsurenceItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to modify");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);
    oModle.setProperty("/editMode", true);

    const oData = oViewModel.oData.Insurance.results[slectedRowIndex];
    if (oData.InsurenceDate) {
        const parts = oData.InsurenceDate.split("/");
        this.byId("idDate").setDateValue(
            new Date(parts[2], parts[1] - 1, parts[0])
        );
    }

    this.byId("idtypeInc").setSelectedKey(oData.InsurenceType);
    this.byId("idothers").setValue(oData.OtherInsurance);
    this.byId("idInsurence").setValue(oData.NameInsureCompany);
    this.byId("idPolicy").setValue(oData.PolicyNumber);
    this.byId("idsumAss").setValue(oData.SumAssured);
    this.byId("idAnnual").setValue(oData.AnnualPremium);
    this.byId("idSource").setSelectedKey(oData.FundingSource);
    this.byId("idotherFundsources").setValue(oData.OtherSource);
    this.byId("idMatured").setSelectedKey(oData.PolicyMatured);
    this.byId("idTotalSum").setValue(oData.TotalSum);
    this.onOthersSelect();
    this.onSourceFundSelect();
    this.onChangePolicyMatured();
    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},
            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Insurance',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Insurance"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.Insurance.results.length; i++) {

                    oData.Insurance.results[i].InsurenceDate = oFormatDate.format(oData.Insurance.results[i].InsurenceDate);
                }
                that.getView().getModel("oViewModel").setData(oData);
                oViewModel.refresh();
                oViewModel.updateBindings()
                MainData = that.getView().getModel("oViewModel");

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

 OnPressCancel: function () {

    const oAdd    = this.getView().byId("idAddBtn");
    const oUpdate = this.getView().byId("idUpdateBtn");
    const oCancel = this.getView().byId("idCancelBtn");

    const oModify = sap.ui.getCore().byId("idModifyBtn");   
    const oDelete = sap.ui.getCore().byId("idDeleteItem");  
    const oTable  = this.getView().byId("idInsurenceTable");

    oAdd?.setVisible(true);
    oUpdate?.setVisible(false);
    oCancel?.setVisible(false);

    oModify?.setEnabled(false);
    oDelete?.setEnabled(false);

    oTable?.removeSelections(true);

    this.resetForm();
},
onRadioSelect: function (oEvent) {

    const oContext = oEvent.getSource().getBindingContext("oViewModel");
    slectedRowIndex = parseInt(
        oContext.getPath().split("/").pop(),
        10
    );
    this.byId("idModifyBtn").setEnabled(true);
    this.byId("idDeleteItem").setEnabled(true);
},
          onTableRowSelect: function (oEvent) {

    const aPaths = oEvent.getSource().getSelectedContextPaths();
    if (!aPaths || aPaths.length === 0) {
        slectedRowIndex = undefined;
        return;
    }

    slectedRowIndex = parseInt(aPaths[0].split("/").pop(), 10);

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

                    for (var i = 0; i < MainData.oData.Insurance.results.length; i++) {
                        var dateParts = MainData.oData.Insurance.results[i].InsurenceDate.split("/");
                        var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                        var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        var reqDate = oFormatDate.parse(formattedDate);
                        MainData.oData.Insurance.results[i].InsurenceDate = new Date(reqDate);

                        // Passing InsurenceType in Caps Log
                        var Insurance = MainData.oData.Insurance.results[i].InsurenceType.toLocaleUpperCase();
                        MainData.oData.Insurance.results[i].InsurenceType = Insurance;

                        if (MainData.oData.Insurance.results[i].PolicyMatured === "No") {
                            MainData.oData.Insurance.results[i].TotalSum = null;
                        }
                    }

                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Insurance";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Jewellery", {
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
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });

            },

            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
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
                this.byId('idInsurenceTable').setModel(oViewModel);
            }
        });
    });
