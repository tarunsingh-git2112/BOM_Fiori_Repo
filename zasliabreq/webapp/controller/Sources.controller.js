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
        return Controller.extend("zasliabreq.controller.Sources", {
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
                                    text: "{= ${oModle>/sEvent} === false ? 'Go to Summary' : 'Save and Go to Summary'}",
                                    type: "Accept",
                                    id: "idNext",
                                    visible: true,
                                    icon:"sap-icon://open-command-field",
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Sources').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oViewModel").getObject();
                window.open(obj.URI);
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

            _fGetGlobalDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();


                that.getOwnerComponent("Sources").getModel("oGlobalModel").setData(oData);
                that.getOwnerComponent("Sources").getModel("oGlobalModel").setDefaultBindingMode("TwoWay");

                MainData = that.getOwnerComponent("Sources").getModel("oGlobalModel");

                if (oData.OtherSources.results.length > 0) {

                    if (oData.OtherSources.results[0].Status === "R") {
                        rejectModel.setData({
                            rejectReason: oData.OtherSources.results[0].ApproverComments.split("-")[1],
                            date: oData.OtherSources.results[0].ApproverComments.split("-")[0]
                        });
                        sap.ui.getCore().setModel(rejectModel, "rejectModel");
                        that.getView().getModel("oModle").setProperty("/rejected", true);
                    }

                    else if ((oData.OtherSources.results[0].Status === "A")) {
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
                } else {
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
                            Screen: "OtherSources",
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

                MessageBox.information('1. All other income like interest (MIDS/QIDR interest earned & interest earned in closed CDR to be reported), Dividend, Rent, Gifts, Argi-income, Matured insurance policies should be reported.', {
                    title: "Important Instructions"
                });

            },

            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                saveEvent = true;

                sap.ui.core.BusyIndicator.show();
                that = this;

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


                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='OtherSources',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var dropdownModelType = new sap.ui.model.json.JSONModel();
                dropdownModelType.setData([]);
                this.getView().setModel(dropdownModelType, "dropdownModelType");

                var aFiltersType = [];
                aFiltersType.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "OtherSources"));
                aFiltersType.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "TypeOfEarning"));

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

            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='OtherSources',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "OtherSources"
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


            onPressAdd: function () {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idtype').getSelectedKey() !== "" &&
                    this.byId('idParticulars').getValue() !== "" &&
                    this.byId('idAmt').getValue() !== ""
                ) {
                    oViewModel.oData.OtherSources.results.push({
                        TypeOfEarning: this.byId('idtype').getSelectedKey(),
                        Particular: this.byId('idParticulars').getValue(),
                        Amount: this.byId('idAmt').getValue(),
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
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }

            },

            onPressUpdate: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idtype').getSelectedKey() !== "" &&
                    this.byId('idParticulars').getValue() !== "" &&
                    this.byId('idAmt').getValue() !== ""
                ) {
                    oViewModel.oData.OtherSources.results[slectedRowIndex].TypeOfEarning = this.byId('idtype').getSelectedKey();
                    oViewModel.oData.OtherSources.results[slectedRowIndex].Particular = this.byId('idParticulars').getValue();
                    oViewModel.oData.OtherSources.results[slectedRowIndex].Amount = this.byId('idAmt').getValue();

                    oViewModel.refresh();
                    oViewModel.updateBindings()
                    this.resetForm();
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
            },

            resetForm: function () {
                this.byId('idtype').setSelectedKey("");
                this.byId('idParticulars').setValue("");
                this.byId('idAmt').setValue("");

            },

            onDeleteItem: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                var deleteRecord = oEvent.getSource().getParent().getParent().getSelectedItem();
                if (deleteRecord === null) {
                    sap.m.MessageToast.show("Please select any row to delete");
                } else {
                    var rowNumber = deleteRecord.sId.split("-")[deleteRecord.sId.split("-").length - 1].replace(/[^0-9]/g, "");
                    oViewModel.oData.OtherSources.results.splice(rowNumber, 1); //removing 1 record from i th index.
                    oViewModel.refresh();
                    oViewModel.updateBindings();

                }

                // Changes done on 24/05/2023
                var deleteRecord = that.getView().byId("idTable").getSelectedItem();
                if (deleteRecord === null) {
                    sap.m.MessageToast.show("Please select any row to delete");
                } else {
                    var rowNumber = deleteRecord.getBindingContextPath().split("/")[deleteRecord.getBindingContextPath().split("/").length - 1];
                    oViewModel.oData.OtherSources.results.splice(rowNumber, 1); //removing 1 record from i th index.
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

                    this.byId('idtype').setSelectedKey(selectedRowItems[0].getValue());
                    this.byId('idParticulars').setValue(selectedRowItems[1].getValue());
                    this.byId('idAmt').setValue(selectedRowItems[2].getValue());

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

                if (saveEvent === true) {                                    // uncommented on 28.06.2023


                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 

                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "OtherSources";
                    MainData.oData.Reqid = sReqId;


                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }
                else {                                               // uncommented on 28.06.2023
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Summary", {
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
                oRouter.navTo("Summary", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });

            },
            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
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
