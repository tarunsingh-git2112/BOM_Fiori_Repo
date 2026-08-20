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
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sReqId, sPernr, FYBeg, FYEnd, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Vehical", {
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
                jQuery.sap.require("sap.m.MessageBox");
                this.getOwnerComponent().getRouter().getRoute('Vehical').attachPatternMatched(this._onObjectMatched, this);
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
                            Screen: "Vehicle",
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
                    pattern: "dd/MM/yyyy",
                });
                // Added on 03.09.2025 (Adii)
                this.getOwnerComponent("Vehical").getModel("oGlobalModel").setData(oData);
                this.getOwnerComponent("Vehical").getModel("oGlobalModel").setDefaultBindingMode("TwoWay");

                MainData = this.getOwnerComponent("Vehical").getModel("oGlobalModel");

                for (var i = 0; i < MainData.oData.Vehicle.results.length; i++) {

                    // oData.Vehicle.results[i].MfgYear = oFormatDate.format(oData.Vehicle.results[i].MfgYear);
                }

                if (oData.Vehicle.results.length > 0) {
                    if (oData.Vehicle.results[0].Status === "R") {
                        rejectModel.setData({
                            rejectReason: oData.Vehicle.results[0].ApproverComments.split("-")[1],
                            date: oData.Vehicle.results[0].ApproverComments.split("-")[0]
                        });
                        sap.ui.getCore().setModel(rejectModel, "rejectModel");
                        this.getView().getModel("oModle").setProperty("/rejected", true);
                    }
                    else if ((oData.Vehicle.results[0].Status === "A")) {
                        this.getView().getModel("oModle").setProperty("/setVisible", false);
                        this.getView().getModel("oModle").setProperty("/setUnvisible", true);
                        this.getView().getModel("oModle").setProperty("/rejected", false);
                    }
                    if (oData.Status === "P") {
                        this.getView().getModel("oModle").setProperty("/setVisible", false);
                        this.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                    else if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                        this.getView().getModel("oModle").setProperty("/setVisible", false);
                        this.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                } else {
                    if (oData.Status === "P") {
                        this.getView().getModel("oModle").setProperty("/setVisible", false);
                        this.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                    else if ((oData.Status === "A") || (oData.Status === "A1") || (oData.Status === "A2") || (oData.Status === "S")) {
                        this.getView().getModel("oModle").setProperty("/setVisible", false);
                        this.getView().getModel("oModle").setProperty("/setUnvisible", true);
                    }
                }
                oViewModel = new sap.ui.model.json.JSONModel(MainData.oData);
                this.getView().setModel(oViewModel, "oViewModel");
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

            onInstructionPopup: function () {

                MessageBox.information('1. All Vehicles (4 Wheelers/ 2 Wheelers/ Others) held during the year should be reported. \n 2. Purchase Value at the time of purchase shall be quoted. \n 3. In case, there is no purchase/ inheritance, please click "same as last year" and go to next step \n 4.  Incase of �SALE� of existing vehicle, then modify existing entry by changing the field name �Vehicle Held or Sold� as SOLD, enter Selling price and Update.', {
                    title: "Important Instructions"
                });

            },


            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                var saveEvent = false;
                sap.ui.core.BusyIndicator.show();
                that = this;
                var oArgs = oEvent.getParameter("arguments");

                this.getView().byId("idYear").setMinDate(new Date(1800, 1, 1));
                this.getView().byId("idYear").setMaxDate(new Date());

                //to handle visibility if Status is approved 
                oModle = new sap.ui.model.json.JSONModel();
                oModle.setData([]);
                this.getView().setModel(oModle, "oModle");

                oModle.setProperty("/sEvent", saveEvent);

                this.getView().getModel("oModle").setProperty("/setVisible", true);
                this.getView().getModel("oModle").setProperty("/setUnvisible", false);
                this.getView().getModel("oModle").setProperty("/rejected", false);

                var rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");


                // oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                // sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                // sReqId = (oEvent.getParameter('arguments').sReqId).toString();
                // FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                // FYEnd = (oEvent.getParameter('arguments').sEndda).toString();

                // Added on 03.09.2025 (Adii)


                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                if (oArgs && oArgs.sPernr && oArgs.sReqId && oArgs.sBegda && oArgs.sEndda) {
                    sPernr = oArgs.sPernr.toString();
                    sReqId = oArgs.sReqId.toString();
                    FYBeg = oArgs.sBegda.toString();
                    FYEnd = oArgs.sEndda.toString();

                    // store values in model
                    oModle.setProperty("/sPernr", sPernr);
                    oModle.setProperty("/sReqId", sReqId);
                    oModle.setProperty("/sBegda", FYBeg);
                    oModle.setProperty("/sEndda", FYEnd);
                }

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Vehicle',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: that._fGetGlobalDataSuccess.bind(that),
                    error: (that._fBackEndInvocationError)
                });

                var dropdownModel = new sap.ui.model.json.JSONModel();
                dropdownModel.setData([]);
                this.getView().setModel(dropdownModel, "dropdownModel");

                var dropdownModelStatus = new sap.ui.model.json.JSONModel();
                dropdownModelStatus.setData([]);
                this.getView().setModel(dropdownModelStatus, "dropdownModelStatus");

                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var aFiltersSources = [];
                aFiltersSources.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Source"));
                aFiltersSources.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "Source"));

                var aFilters2 = [];
                aFilters2.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Vehicle"));
                aFilters2.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "VehicleStatus"));


                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Vehicle"));
                aFilters.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "VehicleType"));


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModel").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters2,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelStatus").setData(oData.results);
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

                var sMsg = "";
                try {
                    var parsed = JSON.parse(oData.responseText);

                    if (parsed.error &&
                        parsed.error.innererror &&
                        parsed.error.innererror.errordetails &&
                        parsed.error.innererror.errordetails.length > 0) {

                        sMsg = parsed.error.innererror.errordetails[0].message;

                    } else if (parsed.error && parsed.error.message && parsed.error.message.value) {

                        sMsg = parsed.error.message.value;

                    } else {
                        sMsg = oData.responseText;
                    }

                } catch (e) {
                    sMsg = oData.responseText || "Backend service error";
                }

                sap.m.MessageBox.error(sMsg);
            },
            onOthersSelect: function () {
                var seleteditem = this.byId('idtypeveh').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idothers').setVisible(true);
                }
                else {
                    this.byId('idothers').setVisible(false);
                }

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
                if (this.getView().byId("idPurValue").getValue() !== "" && this.getView().byId("idSellingPrice").getValue() !== "") {
                    var sp = Number(this.getView().byId("idSellingPrice").getValue());
                    var PurchaseVal = Number(this.getView().byId("idPurValue").getValue());
                    var ProfitLoss = Number(sp - PurchaseVal);
                    this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                }

            },

            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Vehicle',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Vehicle"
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

            onSourceFundSelect: function (oEvent) {

                var seleteditem = this.byId('idSource').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idotherFundsources').setVisible(true);
                }
                else {
                    this.byId('idotherFundsources').setVisible(false);
                }

            },


            resetForm: function () {
                this.byId('idtypeveh').setSelectedKey("");
                this.byId('idPurValue').setValue("");
                this.byId('idothers').setValue("");
                this.byId('idSource').setSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idotherFundsources').setVisible(false);
                this.byId('idYear').setValue("");
                this.byId('idStatus').setSelectedKey("");
                this.byId('idSellingPrice').setValue("");
                this.byId('idProfitLoss').setValue("");
                this.byId('idSellingPrice').setVisible(false);
                this.byId('idProfitLoss').setVisible(false);

            },

            onPressAdd: function () {

                // Added on 03.09.2025 (Adii)

                var oModle = this.getView().getModel("oModle");
                var sPernr = oModle.getProperty("/sPernr");


                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idtypeveh').getSelectedKey() !== "" &&

                    this.byId('idPurValue').getValue() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&

                    this.byId('idYear').getValue() !== "" &&
                    this.byId('idStatus').getSelectedKey() !== ""

                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other value");
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                    }

                    else if (this.byId('idSellingPrice').getVisible() === true && (this.byId('idSellingPrice').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Selling Price or Profit Loss");
                    }

                    else {
                        oViewModel.oData.Vehicle.results.push({
                            VehicleType: this.byId('idtypeveh').getSelectedKey(),
                            OtherVehicle: this.byId('idothers').getValue(),
                            PurchaseValue: this.byId('idPurValue').getValue(),
                            FundsSource: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            MfgYear: this.byId('idYear').getValue(),//.substring(6,10),/////oFormatDate.format(this.byId('idYear').getValue()), //
                            VehicleStatus: this.byId('idStatus').getSelectedKey(),
                            SellingPrice: this.byId('idSellingPrice').getValue(),
                            SaleProfitLoss: this.byId('idProfitLoss').getValue(),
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
                    this.byId('idtypeveh').getSelectedKey() !== "" &&

                    this.byId('idPurValue').getValue() !== "" &&
                    this.byId('idSource').getSelectedKey() !== "" &&

                    this.byId('idYear').getValue() !== "" &&
                    this.byId('idStatus').getSelectedKey() !== ""

                ) {
                    if (this.byId('idothers').getVisible() === true && this.byId('idothers').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other value");
                    }
                    else if (this.byId('idSellingPrice').getVisible() === true && (this.byId('idSellingPrice').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        sap.m.MessageToast.show("Enter Selling Price or Profit Loss");
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                    }

                    else {
                        oViewModel.oData.Vehicle.results[slectedRowIndex].VehicleType = this.byId('idtypeveh').getSelectedKey();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].OtherVehicle = this.byId('idothers').getValue();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].PurchaseValue = this.byId('idPurValue').getValue();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].FundsSource = this.byId('idSource').getSelectedKey();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].MfgYear = this.byId('idYear').getValue();//.substring(6,10); //oFormatDate.format(this.byId('idYear').getValue()); // ////
                        oViewModel.oData.Vehicle.results[slectedRowIndex].VehicleStatus = this.byId('idStatus').getSelectedKey();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].SellingPrice = this.byId('idSellingPrice').getValue();
                        oViewModel.oData.Vehicle.results[slectedRowIndex].SaleProfitLoss = this.byId('idProfitLoss').getValue();

                        oViewModel.refresh();
                        oViewModel.updateBindings()
                        this.resetForm();
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
            },


            // onDeleteItem: function (oEvent) {

            //     saveEvent = true;
            //     oModle.setProperty("/sEvent", saveEvent);


                // var deleteRecord = oEvent.getSource().getParent().getParent().getSelectedItem();
                // if (deleteRecord === null) {
                //     sap.m.MessageToast.show("Please select any row to delete");
                // } else {

                //     var rowNumber = deleteRecord.sId.split("-")[deleteRecord.sId.split("-").length - 1];
                //     oViewModel.oData.Vehicle.results.splice(rowNumber, 1); //removing 1 record from i th index.
                //     oViewModel.refresh();
                //     oViewModel.updateBindings();

                // }

                //Changes done on 24/05/2023
            //     var deleteRecord = that.getView().byId("idVehicalTable").getSelectedItem();
            //     if (deleteRecord === null) {
            //         sap.m.MessageToast.show("Please select any row to delete");
            //     } else {
            //         var rowNumber = deleteRecord.getBindingContextPath().split("/")[deleteRecord.getBindingContextPath().split("/").length - 1];
            //         oViewModel.oData.Vehicle.results.splice(rowNumber, 1); //removing 1 record from i th index.
            //         oViewModel.refresh();
            //         oViewModel.updateBindings();
            //     }

            // },

            onDeleteItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to delete");
        return;
    }
    oViewModel.oData.Vehicle.results.splice(slectedRowIndex, 1);
    oViewModel.refresh(true);
    saveEvent = true;
    oModle.setProperty("/sEvent", true);
    slectedRowIndex = undefined;
    this.byId("idModifyBtn").setEnabled(false);
    this.byId("idDeleteItem").setEnabled(false);

    sap.m.MessageToast.show("Record deleted. Please save to confirm.");
},

           handleModifyVehicalItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to Modify");
        return;
    }

    oModle.setProperty("/editMode", true);

    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    var oData = oViewModel.oData.Vehicle.results[slectedRowIndex];

    this.byId('idtypeveh').setSelectedKey(oData.VehicleType);
    this.byId('idothers').setValue(oData.OtherVehicle);
    this.byId('idPurValue').setValue(oData.PurchaseValue);
    this.byId('idSource').setSelectedKey(oData.FundsSource);
    this.byId('idotherFundsources').setValue(oData.OtherSource);
    this.byId('idYear').setValue(oData.MfgYear);
    this.byId('idStatus').setSelectedKey(oData.VehicleStatus);
    this.byId('idSellingPrice').setValue(oData.SellingPrice);
    this.byId('idProfitLoss').setValue(oData.SaleProfitLoss);

    this.onHeldSoldChange();

    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},

            OnPressCancel: function () {
                this.getView().byId("idAddBtn").setVisible(true);
                this.getView().byId("idUpdateBtn").setVisible(false);
                this.getView().byId("idCancelBtn").setVisible(false);
                this.getView().byId("idModifyBtn").setEnabled(false);
                this.getView().byId("idDeleteItem").setEnabled(false);
                this.getView().byId("idVehicalTable").removeSelections(true)
                this.resetForm();

            },

            onHeldSoldChange: function (oEvent) {
                var seleteditem = this.byId('idStatus').getSelectedKey();
                if (seleteditem === "Sold" || seleteditem === "sold") {
                    this.byId('idLblSP').setVisible(true);
                    this.byId('idSellingPrice').setVisible(true);
                    this.byId('idLblProfitLoss').setVisible(true);
                    this.byId('idProfitLoss').setVisible(true);
                }
                else {
                    this.byId('idLblSP').setVisible(false);
                    this.byId('idSellingPrice').setVisible(false);
                    this.byId('idSellingPrice').setValue("");
                    this.byId('idLblProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setValue("");
                }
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
            onPressNext: function () {

                // Added on 03.09.2025 (Adii)

                var oModle = this.getView().getModel("oModle");
                var sPernr = oModle.getProperty("/sPernr");
                var sReqId = oModle.getProperty("/sReqId");
                var FYBeg = oModle.getProperty("/sBegda");
                var FYEnd = oModle.getProperty("/sEndda");
                var saveEvent = oModle.getProperty("/sEvent");

                var oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                var that = this;

                if (saveEvent === true) {

                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 

                    for (var i = 0; i < MainData.oData.Vehicle.results.length; i++) {
                        // var dateParts = MainData.oData.Vehicle.results[i].MfgYear.split("/");
                        // var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                        // var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        // var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        // var reqDate = oFormatDate.parse(formattedDate);
                        // MainData.oData.Vehicle.results[i].MfgYear = new Date(reqDate);

                        // if (MainData.oData.Vehicle.results[i].VehicleStatus === "Held") {
                        //     MainData.oData.Vehicle.results[i].SellingPrice = null;
                        //     MainData.oData.Vehicle.results[i].SaleProfitLoss = null;
                        // }
                        if (MainData.oData.Vehicle.results[i].VehicleStatus === "Held/Purchase" || MainData.oData.Vehicle.results[i].VehicleStatus === "Held") {
                            MainData.oData.Vehicle.results[i].SellingPrice = null;
                            MainData.oData.Vehicle.results[i].SaleProfitLoss = null;
                            MainData.oData.Vehicle.results[i].VehicleStatus = "Held";
                        }
                    }

                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Vehicle";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {

                        // success: this._fGetSaveCallSuccess.bind(this),
                        // error: (that._fBackEndInvocationError)
                        // Added on 03.09.2025 (Adii)
                        success: this._fGetSaveCallSuccess.bind(this),
                        error: this._fBackEndInvocationError.bind(this)
                    });

                }
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("Insurence", {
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
                // Added on 03.09.2025 (Adii)
                var oModle = this.getView().getModel("oModle");
                var sPernr = oModle.getProperty("/sPernr");
                var sReqId = oModle.getProperty("/sReqId");
                var FYBeg = oModle.getProperty("/sBegda");
                var FYEnd = oModle.getProperty("/sEndda");

                // that._fGetGlobalDataSuccess(oData);
                //  that.getView().byId("UploadCollection").destroy();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });

                // that._onObjectMatched();
                // that.onPressClear();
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

            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },
            onPressMain: function () {

                // Added on 03.09.2025 (Adii)
                var oModle = this.getView().getModel("oModle");
                var sPernr = oModle.getProperty("/sPernr");
                var sReqId = oModle.getProperty("/sReqId");
                var FYBeg = oModle.getProperty("/sBegda");
                var FYEnd = oModle.getProperty("/sEndda");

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
                this.byId('idVehicalTable').setModel(oViewModel);
            }
        });
    });
