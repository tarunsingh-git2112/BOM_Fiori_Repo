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
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sPernr, sReqId, FYBeg, FYEnd, Sale, MandtErr, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Jewellery", {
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
                this.getOwnerComponent().getRouter().getRoute('Jewellery').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onInstructionPopup: function () {

                MessageBox.information('1. The Lady Officer employee shall mention purchase price of gold ornaments, gifted to her at the time of marriage by parents, inherited or acquired by her. \n 2. Male officer employees shall mention purchase of gold / gold ornaments inherited / acquired / gifted. \n 3. Any change due to sale or purchase shall be reported. \n 4. Incase of �SALE� of already acquired Jewellery, then modify existing entry by changing the field name �Entry TYPE� as SALE, enter Selling price and Update.', {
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
                            Screen: "Jewellery",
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
                MandtErr = false;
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


                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Jewellery',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var dropdownModel = new sap.ui.model.json.JSONModel();
                dropdownModel.setData([]);
                this.getView().setModel(dropdownModel, "dropdownModel");


                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var aFiltersSources = [];
                aFiltersSources.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Source"));
                aFiltersSources.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Source"));


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Jewellery"));
                aFilters.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "JewellerySold"));


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModel").setData(oData.results);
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

            _fGetGlobalDataSuccess: function (oData) {

    sap.ui.core.BusyIndicator.hide();

    oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
        pattern: "dd/MM/yyyy"
    });

    that.getOwnerComponent("Jewellery")
        .getModel("oGlobalModel")
        .setData(oData);

    that.getOwnerComponent("Jewellery")
        .getModel("oGlobalModel")
        .setDefaultBindingMode("TwoWay");

    MainData = that.getOwnerComponent("Jewellery").getModel("oGlobalModel");

    if (oData.Jewellery && oData.Jewellery.results) {
        oData.Jewellery.results.forEach(function (item) {
            if (item.DateOfPurchase) {
                item.DateOfPurchase = oFormatDate.format(
                    new Date(item.DateOfPurchase)
                );
            }
        });
    }

    const status = oData.Status;

    if (status === "R") {

        rejectModel.setData({
            rejectReason: oData.Jewellery.results[0].ApproverComments.split("-")[1],
            date: oData.Jewellery.results[0].ApproverComments.split("-")[0]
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

        const tbl = that.byId("idJewelleryTable");
        if (tbl) {
            tbl.setMode("None");
            tbl.removeSelections(true);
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



            onEnterAppxWeight: function () {
                if (this.byId('idWeightSold').getVisible() === true) {
                    this.byId('idWeightSold').setValue(this.byId('idWeight').getValue());
                }
            },

            onChangeSoldWeight: function () {

                var total = Number(this.getView().byId("idWeight").getValue());
                var sold = Number(this.getView().byId("idWeightSold").getValue());
                if (total < sold) {
                    sap.m.MessageBox.error("Weight to be sold cannot be grater than Total Weight");
                    return true;

                }
                else {
                    return false;
                }
            },

            onEntryTypeSelect: function () {
                var seleteditem = this.byId('idEntryType').getSelectedKey();
                if (seleteditem === "Sale" || seleteditem === "sale" || seleteditem === "SALE") {

                    Sale = true;
                    this.byId('idWeightSoldLbl').setVisible(true);
                    this.byId('idWeightSold').setVisible(true);
                    this.byId('idWeightSold').setValue(this.byId('idWeight').getValue());
                    this.byId('idsellingPLbl').setVisible(true);
                    this.byId('idsellingP').setVisible(true);
                    this.byId('idProfitLossLbl').setVisible(true);
                    this.byId('idProfitLoss').setVisible(true);
                    this.byId('idTxtDesc').setVisible(false);
                    this.byId('idSelectDesc').setVisible(true);
                    this.byId('idSource').setVisible(false); //(07.07.2023) Added as they need it based on selection.

                    this.byId('lblidpurchase1').setVisible(true);
                    this.byId('idpurchase1').setVisible(true);

                    this.byId('lblidpurchase').setVisible(false);
                    this.byId('idpurchase').setVisible(false);


                    var dropdownModelDesc = new sap.ui.model.json.JSONModel();
                    dropdownModelDesc.setData([]);
                    this.getView().setModel(dropdownModelDesc, "dropdownModelDesc");


                    var aFilters1 = [];
                    aFilters1.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Jewellery"));
                    aFilters1.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "JewelleryDesc"));


                    oBackEndModel.read("/DropDownListSet", {
                        filters: aFilters1,
                        success: function (oData) {

                            sap.ui.core.BusyIndicator.hide();
                            that.getView().getModel("dropdownModelDesc").setData(oData.results);
                        },
                        error: (that._fBackEndInvocationError)
                    });



                }
                else {
                    Sale = false;
                    this.byId('idWeightSoldLbl').setVisible(false);
                    this.byId('idWeightSold').setVisible(false);
                    this.byId('idWeightSold').setValue("");
                    this.byId('idsellingPLbl').setVisible(false);
                    this.byId('idsellingP').setVisible(false);
                    this.byId('idsellingP').setValue("");
                    this.byId('idProfitLossLbl').setVisible(false);
                    this.byId('idProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setValue("");
                    this.byId('idTxtDesc').setVisible(true);
                    this.byId('idSelectDesc').setVisible(false);
                    this.byId('idSource').setVisible(true); //(07.07.2023) Added as they need it based on selection.

                    this.byId('lblidpurchase1').setVisible(false);
                    this.byId('idpurchase1').setVisible(false);

                    this.byId('lblidpurchase').setVisible(true);
                    this.byId('idpurchase').setVisible(true);

                }
            },

            calculateProfitLoss: function () {
                if (Sale) {
                    if (this.getView().byId("idpurchase1").getValue() !== "" && this.getView().byId("idsellingP").getValue() !== "") {
                        var sp = Number(this.getView().byId("idsellingP").getValue());
                        var PurchaseVal = Number(this.getView().byId("idpurchase1").getValue());
                        var ProfitLoss = Number(sp - PurchaseVal);
                        this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                    }

                }
                else {
                    if (this.getView().byId("idpurchase").getValue() !== "" && this.getView().byId("idsellingP").getValue() !== "") {
                        var sp = Number(this.getView().byId("idsellingP").getValue());
                        var PurchaseVal = Number(this.getView().byId("idpurchase").getValue());
                        var ProfitLoss = Number(sp - PurchaseVal);
                        this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                    }
                }


            },

            resetForm: function () {
                this.byId('idEntryType').setSelectedKey("");
                this.byId('idDate').setValue("");
                this.byId('idWeight').setValue("");
                this.byId('idTxtDesc').setValue("");
                this.byId('idSelectDesc').setSelectedKey("");
                this.byId('idpurchase').setValue("");
                this.byId('idpurchase1').setValue("");
                this.byId('idSource').setSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idJewSold').setSelectedKey("");
                this.byId('idWeightSold').setValue("");
                this.byId('idsellingP').setValue("");
                this.byId('idProfitLoss').setValue("");
                this.byId('idsellingP').setVisible(false);
                this.byId('idProfitLoss').setVisible(false);
            },

            onSideNavigationSelect: function () {

                var selectedView = this.getView().byId("sideNavigation").getSelectedKey();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo(selectedView, {
                    sPernr: sPernr,
                    sReqId: sReqId
                });
            },

            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Jewellery',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Jewellery"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.Jewellery.results.length; i++) {

                    oData.Jewellery.results[i].DateOfPurchase = oFormatDate.format(oData.Jewellery.results[i].DateOfPurchase);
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

            onPressAdd: function (oEvent) {
                if (this.onChangeSoldWeight()) {
                    return;
                }
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idEntryType').getSelectedKey() !== "" &&
                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idWeight').getValue() !== ""
                    // this.byId('idpurchase').getValue() !== "" &&
                    // this.byId('idSource').getSelectedKey() !== "" //(07.07.2023) Commented as they need it based on selection.

                    //  this.byId('idJewSold').getSelectedKey() !== ""


                ) {
                    if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                        MandtErr = true;
                    }
                    else if (this.byId('idpurchase').getVisible() === true && this.byId('idpurchase').getValue() === "") {
                        sap.m.MessageToast.show(" Enter Value at time purchase/inheritance");
                        MandtErr = true;
                    }
                    else if (this.byId('idpurchase1').getVisible() === true && this.byId('idpurchase1').getValue() === "") {
                        sap.m.MessageToast.show(" Enter Value of selling gram units at time purchase/inheritance");
                        MandtErr = true;
                    }
                    else if (this.byId('idWeightSold').getVisible() === true && (this.byId('idWeightSold').getValue() === "" || this.byId('idsellingP').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Selling Price or weight of Jewellery");
                        MandtErr = true;
                    }
                    else if (this.byId('idTxtDesc').getValue() === "" && (this.byId('idTxtDesc').getVisible() === true)) {
                        sap.m.MessageToast.show("Enter Description");
                        MandtErr = true;
                    }
                    else if (this.byId('idSelectDesc').getSelectedKey() === "" && (this.byId('idSelectDesc').getVisible() === true)) {
                        sap.m.MessageToast.show("Enter Description");
                        MandtErr = true;
                    }




                    else {
                        if (Sale) {
                            var Desc = this.byId('idSelectDesc').getSelectedKey();
                            var ValuePurchaseTime = this.byId('idpurchase1').getValue();
                        }
                        else {
                            var Desc = this.byId('idTxtDesc').getValue();
                            var ValuePurchaseTime = this.byId('idpurchase').getValue();
                        }
                        oViewModel.oData.Jewellery.results.push({
                            JewelleryStatus: this.byId('idEntryType').getSelectedKey().toLocaleUpperCase(),
                            DateOfPurchase: oFormatDate.format(this.byId('idDate').getDateValue()),
                            Weight: this.byId('idWeight').getValue(),
                            JewelleryDesc: Desc,
                            ValuePurchaseTime: ValuePurchaseTime,
                            FundsSource: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            JewellerySold: this.byId('idJewSold').getSelectedKey(),
                            SoldJewelleryWeight: this.byId('idWeightSold').getValue(),
                            SellingPrice: this.byId('idsellingP').getValue(),
                            SaleProfitLoss: this.byId('idProfitLoss').getValue(),
                            Begda: null,
                            Endda: null,
                            Pernr: sPernr,
                            Seqno: null,
                            Status: "",
                            StatusText: "",
                            ApproverComments: "",
                            Waers: "INR"
                        });
                        oViewModel.refresh();
                        oViewModel.updateBindings();
                        var add = true;
                        this.onSave(add);
                        this.resetForm();
                        MandtErr = false;
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                    MandtErr = true;
                }

            },
            onPressUpdate: function (oEvent) {
                if (this.onChangeSoldWeight()) {
                    return;
                }
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idEntryType').getSelectedKey() !== "" &&
                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idWeight').getValue() !== ""

                    // this.byId('idpurchase').getValue() !== "" &&
                    // this.byId('idSource').getSelectedKey() !== "" //(07.07.2023) Commented as they need it based on selection.

                    //  this.byId('idJewSold').getSelectedKey() !== ""

                ) {
                    if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                        MandtErr = true;
                    }
                    else if (this.byId('idWeightSold').getVisible() === true && (this.byId('idWeightSold').getValue() === "" || this.byId('idsellingP').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Selling Price or weight of Jewellery");
                        MandtErr = true;
                    }
                    else if (this.byId('idpurchase').getVisible() === true && this.byId('idpurchase').getValue() === "") {
                        sap.m.MessageToast.show(" Enter Value at time purchase/inheritance");
                        MandtErr = true;
                    }
                    else if (this.byId('idpurchase1').getVisible() === true && this.byId('idpurchase1').getValue() === "") {
                        sap.m.MessageToast.show(" Enter Value of selling gram units at time purchase/inheritance");
                        MandtErr = true;
                    }
                    else if (this.byId('idTxtDesc').getValue() === "" && (this.byId('idTxtDesc').getVisible() === true)) {
                        sap.m.MessageToast.show("Enter Description");
                        MandtErr = true;
                    }
                    else if (this.byId('idSelectDesc').getSelectedKey() === "" && (this.byId('idSelectDesc').getVisible() === true)) {
                        sap.m.MessageToast.show("Enter Description");
                        MandtErr = true;
                    }


                    else {
                        oViewModel.oData.Jewellery.results[slectedRowIndex].JewelleryStatus = this.byId('idEntryType').getSelectedKey();
                        oViewModel.oData.Jewellery.results[slectedRowIndex].DateOfPurchase = oFormatDate.format(this.byId('idDate').getDateValue());
                        oViewModel.oData.Jewellery.results[slectedRowIndex].Weight = this.byId('idWeight').getValue();
                        if (Sale) {
                            oViewModel.oData.Jewellery.results[slectedRowIndex].JewelleryDesc = this.byId('idSelectDesc').getSelectedKey();
                            var ValuePurchaseTime = this.byId('idpurchase1').getValue();
                        }
                        else {
                            oViewModel.oData.Jewellery.results[slectedRowIndex].JewelleryDesc = this.byId('idTxtDesc').getValue();
                            var ValuePurchaseTime = this.byId('idpurchase').getValue();
                        }

                        oViewModel.oData.Jewellery.results[slectedRowIndex].ValuePurchaseTime = ValuePurchaseTime;
                        oViewModel.oData.Jewellery.results[slectedRowIndex].FundsSource = this.byId('idSource').getSelectedKey();
                        oViewModel.oData.Jewellery.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        oViewModel.oData.Jewellery.results[slectedRowIndex].JewellerySold = this.byId('idJewSold').getSelectedKey();
                        oViewModel.oData.Jewellery.results[slectedRowIndex].SoldJewelleryWeight = this.byId('idWeightSold').getValue();
                        oViewModel.oData.Jewellery.results[slectedRowIndex].SellingPrice = this.byId('idsellingP').getValue();
                        oViewModel.oData.Jewellery.results[slectedRowIndex].SaleProfitLoss = this.byId('idProfitLoss').getValue();

                        oViewModel.refresh();
                        oViewModel.updateBindings();
                        var add = true;
                        this.onSave(add);
                        this.resetForm();
                        MandtErr = false;

                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                    MandtErr = true;
                }

            },
          onDeleteItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to delete");
        return;
    }

    oViewModel.oData.Jewellery.results.splice(slectedRowIndex, 1);
    oViewModel.refresh(true);

    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    slectedRowIndex = undefined;

    this.byId("idModifyBtn").setEnabled(false);
    this.byId("idDeleteItem").setEnabled(false);

    sap.m.MessageToast.show("Record deleted. Please save to confirm.");
},

          handleModifyJewelleryItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to Modify");
        return;
    }

    oModle.setProperty("/editMode", true);
    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    var oData = oViewModel.oData.Jewellery.results[slectedRowIndex];

    this.byId("idEntryType").setSelectedKey(oData.JewelleryStatus);
    this.byId("idDate").setValue(oData.DateOfPurchase);
    this.byId("idWeight").setValue(oData.Weight);
    this.byId("idTxtDesc").setValue(oData.JewelleryDesc);
    this.byId("idpurchase").setValue(oData.ValuePurchaseTime);
    this.byId("idSource").setSelectedKey(oData.FundsSource);
    this.byId("idotherFundsources").setValue(oData.OtherSource);
    this.byId("idWeightSold").setValue(oData.SoldJewelleryWeight);
    this.byId("idsellingP").setValue(oData.SellingPrice);
    this.byId("idProfitLoss").setValue(oData.SaleProfitLoss);

    // Handle SALE / PURCHASE visibility
    this.onEntryTypeSelect();

    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},
onRadioSelect: function (oEvent) {
    const oItem = oEvent.getSource().getParent(); // ColumnListItem
    const oTable = this.byId("idJewelleryTable");

    oTable.removeSelections(true);
    oTable.setSelectedItem(oItem);

    slectedRowIndex =
        oItem.getBindingContext("oViewModel").getPath().split("/").pop();

    this.byId("idModifyBtn").setEnabled(true);
    this.byId("idDeleteItem").setEnabled(true);
},

         OnPressCancel: function () {

    const oAddBtn     = this.getView().byId("idAddBtn");
    const oUpdateBtn  = this.getView().byId("idUpdateBtn");
    const oCancelBtn  = this.getView().byId("idCancelBtn");
    const oModifyBtn  = this.getView().byId("idModifyBtn");
    const oDeleteBtn  = this.getView().byId("idDeleteItem");
    const oTable      = this.getView().byId("idJewelleryTable");

    oAddBtn?.setVisible(true);
    oUpdateBtn?.setVisible(false);
    oCancelBtn?.setVisible(false);

    oModifyBtn?.setEnabled(false);
    oDeleteBtn?.setEnabled(false);

    oTable?.removeSelections(true);

    this.resetForm();
},
            onTableRowSelect: function (oEvent) {

    var aPaths = oEvent.getSource().getSelectedContextPaths();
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
                if (MandtErr) {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
                else {
                    var add = false;
                    this.onSave(add);
                }
            },

            onSave(add) {

                if (this.onChangeSoldWeight()) {
                    return;
                }

                if (saveEvent === true) {                 // uncommented on 28.06.2023

                    sap.ui.core.BusyIndicator.show();


                    for (var i = 0; i < MainData.oData.Jewellery.results.length; i++) {
                        // var dateParts = MainData.oData.Jewellery.results[i].DateOfPurchase.split("/");
                        // var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                        // var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        // var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        // var reqDate = oFormatDate.parse(formattedDate);
                        // MainData.oData.Jewellery.results[i].DateOfPurchase = new Date(reqDate);

                        // Passing JewelleryStatus in Caps Log
                        var JewelleryStatus = MainData.oData.Jewellery.results[i].JewelleryStatus.toLocaleUpperCase();
                        MainData.oData.Jewellery.results[i].JewelleryStatus = JewelleryStatus;
                        if (MainData.oData.Jewellery.results[i].JewelleryStatus === "Purchase" || MainData.oData.Jewellery.results[i].JewelleryStatus === "PURCHASE") {
                            MainData.oData.Jewellery.results[i].SellingPrice = null;
                            MainData.oData.Jewellery.results[i].SaleProfitLoss = null;
                            MainData.oData.Jewellery.results[i].SoldJewelleryWeight = null;
                        }
                    }


                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Jewellery";
                    MainData.oData.Reqid = sReqId;
// Added for Offset 31.03.2026 (Adii)
MainData.oData.Jewellery.results.forEach(item => {
    if (item.DateOfPurchase && typeof item.DateOfPurchase === "string") {
        if (item.DateOfPurchase.includes("/")) {
            const p = item.DateOfPurchase.split("/");
        
            item.DateOfPurchase = new Date(p[2], p[1] - 1, p[0]);
        }
    }
});

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.success("Data Saved Successfully as Draft");
                            if (add) {
                                that._fGetGlobalDataSuccess(oData);
                            }
                            else {
                                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                                oRouter.navTo("Shares", {
                                    sPernr: sPernr,
                                    sReqId: sReqId,
                                    sBegda: FYBeg,
                                    sEndda: FYEnd
                                });

                            }

                        },

                        // success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }                                                                        // uncommented on 28.06.2023
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Shares", {
                        sPernr: sPernr,
                        sReqId: sReqId,
                        sBegda: FYBeg,
                        sEndda: FYEnd

                    });
                }

            },

            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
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
formatUIDate: function (oDate) {
    if (!oDate) return "";

    // Already formatted (dd/MM/yyyy)
    if (typeof oDate === "string" && oDate.includes("/") && oDate.split("/").length === 3) {
        return oDate;
    }

    // Convert backend ISO or timestamp to JS Date
    try {
        const d = new Date(oDate);
        if (isNaN(d)) return "";

        // UI needs dd/MM/yyyy
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();

        return `${dd}/${mm}/${yyyy}`;
    } catch (e) {
        return "";
    }
}            // onBeforeRendering: function () {
            //     this.byId('idJewelleryTable').setModel(oViewModel);
            // }
        });
    });
