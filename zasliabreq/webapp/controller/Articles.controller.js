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
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sPernr, sReqId, FYBeg, FYEnd, Sale, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Articles", {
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
                this.getOwnerComponent().getRouter().getRoute('Articles').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");

            },

            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oViewModel").getObject();
                window.open(obj.URI);
            },

            onInstructionPopup: function () {

                MessageBox.information('1. Other movable properties like electronics, furniture, paintings, artifacts, etc should be reported \n 2. Furniture acquired by officer under "Furniture Facility for Officer" should not be reported.\n 3.Consolidated value of items costing upto 5000 should also be reported (other than items of daily use like clothes, utensils,books,etc.)\n 4. Incase of �SALE� of already acquired Articles, then modify existing entry by changing the field name �Article/Item Status� as Sold, enter Selling price and Update.', {
                    title: "Important Instructions"
                });

            },

            onSelectStatus: function () {
                var seleteditem = this.byId('idArticleStatus').getSelectedKey();
                if (seleteditem === "Sold" || seleteditem === "Sale") {

                    Sale = true;

                    this.byId('idsellingPLbl').setVisible(true);
                    this.byId('idsellingP').setVisible(true);
                    this.byId('idProfitLossLbl').setVisible(true);
                    this.byId('idProfitLoss').setVisible(true);
                }
                else {
                    Sale = false;
                    this.byId('idsellingPLbl').setVisible(false);
                    this.byId('idsellingP').setVisible(false);
                    this.byId('idsellingP').setValue("");
                    this.byId('idProfitLossLbl').setVisible(false);
                    this.byId('idProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setValue("");

                }
            },

            calculateProfitLoss: function () {
                if (this.getView().byId("idPurInherated").getValue() !== "" && this.getView().byId("idsellingP").getValue() !== "") {
                    var sp = Number(this.getView().byId("idsellingP").getValue());
                    var PurchaseVal = Number(this.getView().byId("idPurInherated").getValue());
                    var ProfitLoss = Number(sp - PurchaseVal);
                    this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                }

            },

            _fGetGlobalDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();

                oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd/MM/yyyy",
                });

                that.getOwnerComponent("Articles").getModel("oGlobalModel").setData(oData);
                that.getOwnerComponent("Articles").getModel("oGlobalModel").setDefaultBindingMode("TwoWay");

                MainData = that.getOwnerComponent("Articles").getModel("oGlobalModel");

                for (var i = 0; i < MainData.oData.Article.results.length; i++) {

                    oData.Article.results[i].DateOfPurchase = oFormatDate.format(oData.Article.results[i].DateOfPurchase);
                }


                if (oData.Article.results.length > 0) {
                    if (oData.Article.results[0].Status === "R") {
                        rejectModel.setData({
                            rejectReason: oData.Article.results[0].ApproverComments.split("-")[1],
                            date: oData.Article.results[0].ApproverComments.split("-")[0]
                        });
                        sap.ui.getCore().setModel(rejectModel, "rejectModel");
                        that.getView().getModel("oModle").setProperty("/rejected", true);
                    }

                    else if ((oData.Article.results[0].Status === "A")) {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
                        that.getView().getModel("oModle").setProperty("/rejected", false);
                    }
                    if (oData.Status === "P") {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);

                    }
                    else if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);

                    }
                }
                else {
                    if (oData.Status === "P") {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);

                    }
                    else if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                        that.getView().getModel("oModle").setProperty("/setVisible", false);
                        that.getView().getModel("oModle").setProperty("/setUnvisible", true);

                    }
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

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Article',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                //to handle visibility if Status is approved 
                oModle = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(oModle, "oModle");

                oModle.setProperty("/sEvent", saveEvent);
                this.getView().getModel("oModle").setProperty("/setVisible", true);
                this.getView().getModel("oModle").setProperty("/setUnvisible", false);
                this.getView().getModel("oModle").setProperty("/rejected", false);

                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");



                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var dropdownModelothers = new sap.ui.model.json.JSONModel();
                dropdownModelothers.setData([]);
                this.getView().setModel(dropdownModelothers, "dropdownModelothers");

                var aFiltersSources = [];
                aFiltersSources.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Source"));
                aFiltersSources.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Source"));

                var aFilterother = [];
                aFilterother.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Article"));
                aFilterother.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "ArticleDescription"));


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersSources,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelSource").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilterother,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelothers").setData(oData.results);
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
                            Screen: "Article",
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
            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Article',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.Article.results.length; i++) {

                    oData.Article.results[i].DateOfPurchase = oFormatDate.format(oData.Article.results[i].DateOfPurchase);
                }
                that.getView().getModel("oViewModel").setData(oData);
                oViewModel.refresh();
                oViewModel.updateBindings()
                MainData = that.getView().getModel("oViewModel");

            },

            onSourceFundSelect: function (oEvent) {

                var seleteditem = this.byId('idSource').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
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
                    this.byId('idDescription').getSelectedKey() !== "" &&

                    this.byId('iItemDesc').getValue() !== "" &&
                    this.byId('idPurchse').getValue() !== "" &&
                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idPurInherated').getValue() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&
                    this.byId('idArticleStatus').getSelectedKey() !== ""
                ) {
                    if (this.byId('idItemsValue').getValue() > 5000) {
                        sap.m.MessageToast.show("Consolidate value cannot exceeds 5000");
                    }
                    else if (this.byId('idsellingP').getVisible() === true && (this.byId('idsellingP').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Selling Price of Article/Item");

                    }
                    else {
                        oViewModel.oData.Article.results.push({
                            ArticleDescription: this.byId('idDescription').getSelectedKey(),
                            ItemDescription: this.byId('iItemDesc').getValue(),
                            OtherArticle: "",
                            Name: this.byId('idPurchse').getValue(),
                            DateOfPurchase: oFormatDate.format(this.byId('idDate').getDateValue()),
                            ValuePurchase: this.byId('idPurInherated').getValue(),
                            FundsSource: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            ArticleStatus: this.byId('idArticleStatus').getSelectedKey(),
                            SellingPrice: this.byId('idsellingP').getValue(),
                            SaleProfitLoss: this.byId('idProfitLoss').getValue(),
                            ConsolidateValue: '0',//this.byId('idItemsValue').getValue(),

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
                    this.byId('idDescription').getSelectedKey() !== "" &&
                    this.byId('iItemDesc').getValue() !== "" &&
                    this.byId('idPurchse').getValue() !== "" &&
                    this.byId('idDate').getValue() !== "" &&
                    this.byId('idPurInherated').getValue() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&
                    this.byId('idArticleStatus').getSelectedKey() !== ""
                ) {
                    if (this.byId('idItemsValue').getValue() > 5000) {
                        sap.m.MessageToast.show("Consolidate value cannot exceeds 5000");
                    }
                    else if (this.byId('idsellingP').getVisible() === true && (this.byId('idsellingP').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Selling Price of Article/Item");

                    }
                    else {
                        oViewModel.oData.Article.results[slectedRowIndex].ArticleDescription = this.byId('idDescription').getSelectedKey();
                        oViewModel.oData.Article.results[slectedRowIndex].ItemDescription = this.byId('iItemDesc').getValue();
                        oViewModel.oData.Article.results[slectedRowIndex].OtherArticle = "";
                        oViewModel.oData.Article.results[slectedRowIndex].Name = this.byId('idPurchse').getValue();
                        oViewModel.oData.Article.results[slectedRowIndex].DateOfPurchase = oFormatDate.format(this.byId('idDate').getDateValue());
                        oViewModel.oData.Article.results[slectedRowIndex].ValuePurchase = this.byId('idPurInherated').getValue();
                        oViewModel.oData.Article.results[slectedRowIndex].FundsSource = this.byId('idSource').getSelectedKey();
                        oViewModel.oData.Article.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        oViewModel.oData.Article.results[slectedRowIndex].ConsolidateValue = '0';// this.byId('idItemsValue').getValue();
                        oViewModel.oData.Article.results[slectedRowIndex].ArticleStatus = this.byId('idArticleStatus').getSelectedKey();
                        oViewModel.oData.Article.results[slectedRowIndex].SellingPrice = this.byId('idsellingP').getValue();
                        oViewModel.oData.Article.results[slectedRowIndex].SaleProfitLoss = this.byId('idProfitLoss').getValue();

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
                this.byId('idDescription').setSelectedKey("");
                this.byId('idothers').setValue("");
                this.byId('idPurchse').setValue("");
                this.byId('idDate').setValue("");
                this.byId('idPurInherated').setValue("");
                this.byId('idSource').getSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idItemsValue').setValue("");
                this.byId('iItemDesc').setValue("");
                this.byId('idsellingP').setValue("");
                this.byId('idProfitLoss').setValue("");
                this.byId('idsellingP').setVisible(false);
                this.byId('idProfitLoss').setVisible(false);
            },

            onDeleteItem: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);


                // var deleteRecord = oEvent.getSource().getParent().getParent().getSelectedItem();
                // if (deleteRecord === null) {
                //     sap.m.MessageToast.show("Please select any row to delete");
                // } else {
                //     var rowNumber = deleteRecord.sId.split("-")[deleteRecord.sId.split("-").length - 1];
                //     oViewModel.oData.Article.results.splice(rowNumber, 1); //removing 1 record from i th index.
                //     oViewModel.refresh();
                //     oViewModel.updateBindings();

                // }

                //Changes done on 24/05/2023
                var deleteRecord = that.getView().byId("idTable").getSelectedItem();
                if (deleteRecord === null) {
                    sap.m.MessageToast.show("Please select any row to delete");
                } else {
                    var rowNumber = deleteRecord.getBindingContextPath().split("/")[deleteRecord.getBindingContextPath().split("/").length - 1];
                    oViewModel.oData.Article.results.splice(rowNumber, 1); //removing 1 record from i th index.
                    oViewModel.refresh();
                    oViewModel.updateBindings();
                }


            },


            handleModifySelectedItem: function (oEvent) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (oEvent.getSource().getParent().getParent().getSelectedItem() != null) {
                    // slectedRowIndex = oEvent.getSource().getParent().getParent().getSelectedItem().sId.split("-")[8];
                    var selectedRowItems = oEvent.getSource().getParent().getParent().getSelectedItem().getCells();
                    //  oEvent.getSource().getParent().getParent().getSelectedItem().getCells()[0].getValue()

                    this.byId('idDescription').setSelectedKey(selectedRowItems[0].getValue());
                    this.byId('iItemDesc').setValue(selectedRowItems[1].getValue());
                    // this.byId('idothers').setValue(selectedRowItems[2].getValue());
                    this.byId('idPurchse').setValue(selectedRowItems[2].getValue());
                    this.byId('idDate').setValue(selectedRowItems[3].getValue());
                    this.byId('idPurInherated').setValue(selectedRowItems[4].getValue());
                    this.byId('idSource').setSelectedKey(selectedRowItems[5].getValue());
                    this.byId('idotherFundsources').setValue(selectedRowItems[6].getValue());
                    //  this.byId('idItemsValue').setValue(selectedRowItems[8].getValue());
                    this.byId('idArticleStatus').setSelectedKey(selectedRowItems[7].getValue());
                    this.byId('idsellingP').setValue(selectedRowItems[8].getValue());
                    this.byId('idProfitLoss').setValue(selectedRowItems[9].getValue());

                    this.getView().byId("idAddBtn").setVisible(false);
                    this.getView().byId("idUpdateBtn").setVisible(true);
                    this.getView().byId("idCancelBtn").setVisible(true);
                }
                else {
                    sap.m.MessageToast.show("Please select any row to Modify");
                }
            },
            OnPressCancel: function () {
                this.getView().byId("idAddBtn").setVisible(true);
                this.getView().byId("idUpdateBtn").setVisible(false);
                this.getView().byId("idCancelBtn").setVisible(false);
                this.getView().byId("idModifyBtn").setEnabled(false);
                this.getView().byId("idDeleteItem").setEnabled(false);
                this.getView().byId("idTable").removeSelections(true)
                this.resetForm();

            },

            onTableRowSelect: function (oEvent) {
                slectedRowIndex = oEvent.getSource().getSelectedContextPaths()[0].split("/")[3];
                this.getView().byId("idModifyBtn").setEnabled(true);
                this.getView().byId("idDeleteItem").setEnabled(true);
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
                    for (var i = 0; i < MainData.oData.Article.results.length; i++) {
                        var dateParts = MainData.oData.Article.results[i].DateOfPurchase.split("/");
                        var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);
                        var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        var reqDate = oFormatDate.parse(formattedDate);


                        MainData.oData.Article.results[i].DateOfPurchase = new Date(reqDate);
                        if (MainData.oData.Article.results[i].ArticleStatus === "Held" || MainData.oData.Article.results[i].ArticleStatus === "Purchase") {
                            MainData.oData.Article.results[i].SellingPrice = null;
                            MainData.oData.Article.results[i].SaleProfitLoss = null;


                        }
                    }


                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Article";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });


                }
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Credit", {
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


            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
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
