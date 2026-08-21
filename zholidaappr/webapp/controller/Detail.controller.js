sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator, JSONModel, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter) {
        "use strict";
        var that, sPernr, oDetailHeaderModel;
        return Controller.extend("zholidaappr.controller.Detail", {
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
                                    text: "Waiting",
                                    type: "Emphasized",
                                    visible: "{=${oLocalModel>/oVisible}==='Waiting'?true:false}",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Emphasized",
                                    visible: "{=${oLocalModel>/oVisible}==='Cancel'?true:false}",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    visible: "{=${oLocalModel>/oVisible}==='Reject'?true:false}",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Approve",
                                    type: "Accept",
                                    visible: "{=${oLocalModel>/oVisible}==='Approve'?true:false}",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel Request",
                                    type: "Emphasized",
                                    visible: "{=${oDetailHeaderModel>/ReqStatus}==='APPROVED'?true:false}",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getOwnerComponent().getRouter().getRoute('Detail').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oRoute) {
                var that = this,
                    oArg = oRoute.getParameter('arguments'),
                    oReqPernr = oArg.Pernr,
                    filters = [];
                this.oTripId = oArg.TripId;
                this.Headerdata = [];
                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oDetailHeaderModel = new JSONModel();
                this.getView().setModel(oDetailHeaderModel, "oDetailHeaderModel");
                var oAttachmentModel = new JSONModel();
                this.getView().setModel(oAttachmentModel, "oAttachmentModel");
                var oLocalModel = new JSONModel();
                this.getView().setModel(oLocalModel, "oLocalModel");
                sap.ui.core.BusyIndicator.show();
                this.getOwnerComponent().getModel().read("/TripSet(TripId='" + this.oTripId + "')", {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        // this.getView().byId("idBar").setVisible(true);
                        this.getView().byId("idFooterToolbar").setVisible(true);
                        this.getView().byId("simpleId").setVisible(true);
                        if (!!oData) {
                            this.getView().getModel('oDetailHeaderModel').setProperty("/", oData);
                            this.Headerdata.push(oData);

                        }
                    }.bind(this),
                    error: function (error, responce) {
                        sap.ui.core.BusyIndicator.hide();
                        // this.getView().byId("idBar").setVisible(false);
                        this.getView().byId("idFooterToolbar").setVisible(false);
                        this.getView().byId("simpleId").setVisible(false);
                        var oMes = "something went wrong while fetching the data,please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
                that._fnAttachmentCall();
            },

            _fnAttachmentCall: function () {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("TripId", sap.ui.model.FilterOperator.EQ, this.oTripId));
                sap.ui.core.BusyIndicator.show();
                this.getOwnerComponent().getModel().read("/AttachmentSet", {
                    filters: aFilters,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        if (!!oData) {
                            this.getView().getModel('oAttachmentModel').setProperty("/", oData);
                        }
                    }.bind(this),
                    error: function (error, responce) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "something went wrong while fetching the data,please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },

            onLinkPress: function () {
                var type = 'ALLOTMENTLETTER';
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var url = sServiceURL + "/AttachmentSet(TripId='" + this.oTripId + "',FileType='" + type + "')/$value";
                var opdfViewer = new sap.m.PDFViewer();
                opdfViewer.setSource(url);
                opdfViewer.setTitle("ALLOTMENT LETTER");
                window.open(url);
            },

            oComments: function (oVal) {
                if (oVal === "APPROVED" || oVal === "OPEN" || oVal === "WAITING") {
                    return true;
                } else {
                    return false;
                }
            },

            oDateEdit: function (oVal) {
                if (oVal === "OPEN" || oVal === "WAITING") {
                    return true;
                } else {
                    return false;
                }

            },

            // onchangeCheckIn: function (oEvent){
            //     // var StartDate = oEvent.mParameters.newValue;
            //     var StartDate = new Date(that.getView().byId("idCheckIn").getDateValue());

            // },

            // onchangeCheckOut: function (oEvent) {
            //     var EndDate = new Date(that.getView().byId("idCheckOut").getDateValue());
            // },

            // Amount To Be Debited Calculation of (IGST,CGST,SGST,BaseAmout)
            getTotalAmount: function () {
                var StartDate = new Date(this.getView().byId("idCheckIn").getDateValue());
                var EndDate = new Date(this.getView().byId("idCheckOut").getDateValue());
                var diff = Math.abs(StartDate.getTime() - EndDate.getTime());
                var diffD = Math.ceil(diff / (1000 * 60 * 60 * 24));
                var BaseAmount = this.getView().getModel("oDetailHeaderModel").getData().BaseAmount;
                var Cgst = this.getView().getModel("oDetailHeaderModel").getData().Cgst;
                var Sgst = this.getView().getModel("oDetailHeaderModel").getData().Sgst;
                var Igst = this.getView().getModel("oDetailHeaderModel").getData().Igst;
                var TotalAmt1 = (Number(BaseAmount) + Number(Cgst) + Number(Sgst) + Number(Igst));
                var TotAmt = TotalAmt1 * diffD;
                oDetailHeaderModel.oData.TotalAmount = parseFloat(TotAmt).toFixed(2);
            },

            handleLinkPress: function (oEvent) {
                debugger;
                var obj = oEvent.getSource().getBindingContext("oAttachmentModel").getObject();
                window.open(obj.Uri);
            },

            onComboChange: function (oEvent) {
                var oSelectedKey = oEvent.getSource().getSelectedKey();
                this.getView().getModel("oLocalModel").setProperty("/oVisible", oSelectedKey);
            },
            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Main");

            },
            onPressCancell: function () {
                debugger;
                var that = this;
                this.getView().byId('comboBoxId').setSelectedKey('');
                var oComments = this.getView().byId("idApprvrComments").getValue();
                var value = "CANCELLED";
                var oDisplaymsg = "Request has been Cancelled";
                var oUpload = this.getView().byId('UploadCollection');
                // if (oUpload.getItems().length <= 0) {
                //     MessageBox.error(" Please Upload the Attachment");
                //     return false;
                // }


                //this.Headerdata[0].TripToAttachment = this.getView().getModel("ProjectData").getProperty("/Attachments");
                delete this.Headerdata[0].TripToHeader;
                delete this.Headerdata[0].TripToAttachment;
                var payload = {};
                payload.Comments = oComments;
                payload.ReqStatus = value;

                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].Comments = oComments;
                // this.getView().byId("idApprvrComments").setValue("");
                var oBackEndModel = this.getOwnerComponent().getModel();
                //oBackEndModel.defaultUpdateMethod(sap.ui.model.odata.UpdateMethod.Put);
                // oBackEndModel.sDefaultUpdateMethod = sap.ui.model.odata.UpdateMethod.PUT;


                sap.ui.core.BusyIndicator.show();
                oBackEndModel.update("/TripSet(TripId='" + this.Headerdata[0].TripId + "')", this.Headerdata[0], {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        //that.onStartUpload();
                        sap.m.MessageBox.success(
                            oDisplaymsg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getView().byId("UploadCollection").removeAllItems();
                                    that.getView().byId("idApprvrComments").setValue("");
                                    that.getOwnerComponent().getRouter().navTo("Main");
                                }
                            }
                        }
                        );

                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });
            },
            // Approving the request
            onPressButton: function (oEvent, sKey) {
                var that = this;
                this.getView().byId('comboBoxId').setSelectedKey('');
                var oComments = this.getView().byId("idApprvrComments").getValue();
                var value;
                var oDisplaymsg;
                var oUpload = this.getView().byId('UploadCollection');
                // if (oUpload.getItems().length <= 0 && sKey === "A") {
                //     MessageBox.error(" Please Upload the Attachment");
                //     return false;
                // }
                if (sKey === "A") {
                    value = "APPROVED";
                    oDisplaymsg = "Request has been Approved";
                } else if (sKey === "W") {
                    value = "WAITING";
                    oDisplaymsg = "Request has been kept in Waiting List";
                } else if (sKey === "C") {
                    value = "CANCELLED";
                    oDisplaymsg = "Request has been Cancelled";
                } else if (sKey === "R") {
                    value = "REJECTED";
                    oDisplaymsg = "Request has been Rejected";
                }

                this.Headerdata[0].TripToAttachment = this.getView().getModel("ProjectData").getProperty("/Attachments");
                delete this.Headerdata[0].TripToHeader;

                this.Headerdata[0].ReqStatus = value;
                this.Headerdata[0].Comments = oComments;
                // this.getView().byId("idApprvrComments").setValue("");
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.create("/TripSet", this.Headerdata[0], {
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        //that.onStartUpload();
                        sap.m.MessageBox.success(
                            oDisplaymsg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getView().byId("UploadCollection").removeAllItems();
                                    that.getView().byId("idApprvrComments").setValue("");
                                    that.getOwnerComponent().getRouter().navTo("Main");

                                }
                            }
                        }
                        );

                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });


            },



            //Attachments
            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var oUploadCollection = oEvent.getSource();
                // // Header Token
                // var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                //     name: "x-csrf-token",
                //     value: "securityTokenFromModel"
                // });
                // oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                // //  MessageToast.show("Event change triggered");
                // var oModel = this.getView().getModel("ProjectData");
                // var oModelData = oModel.getData();


                // var obj = {
                //     "FileContent": fileContent,
                //     "FileID": Math.floor(Math.random() * 143143),
                // };
                // // oModelData.Attachments = []; //Not allowing multiple file upload
                // oModelData.Attachments.push(obj);
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelect(oEvent);
                } else {
                    MessageBox.error("Failed of uploading the documents, Please try again")
                }
            },

            handleFileSelect: function (evt) {
                var that = this;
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
                        ftype1 = ".JPG";
                    } else if (ftype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                        ftype1 = ".xlsx";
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
                            "TripId": that.oTripId,
                            "FileType": "APPROVER",
                            "Pernr": that.Headerdata[0].Pernr,
                            "FileName": fname.toString(),
                            "Value": base64,
                            "MimeType": ftype,
                            // Linum: Linum.toString(),
                            // Fname: fname.toString(),
                            // Ftype: ftype1.toString(),
                            // Fdata: base64
                        };
                        filedata.push(xfdata);
                        //excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("ProjectData");
                        var oModelData = oModel.getData();
                        // oModelData.Attachments = []; // not allowing multiple file upload
                        oModelData.Attachments.push(xfdata);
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
                            //excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },
            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();

                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].FileContent.name;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].FileContent.name == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                            // i = -1; //should always start the first for-loop from i=0, if an item unmatches and removed
                        }
                    }
                }

                if (cFiles > 0) {
                    oUploadCollection.upload();
                    //MessageToast.show("Method Upload is called (" + uploadInfo + ")");
                    // MessageBox.information("Uploaded " + uploadInfo);
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    if (sOthersPerrn !== "") {
                        this.slug = sOthersPerrn + "|" + oModelData.Attachments[k].FileContent.name + "|" + sRequestId;
                    } else {
                        this.slug = sPernr + "|" + oModelData.Attachments[k].FileContent.name + "|" + sRequestId;
                    }

                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    // sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: "/sap/opu/odata/sap/ZHH_HOLIDAY_HOME_APPROVER_SRV/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            if (iLength === p) {
                                // sap.ui.core.BusyIndicator.hide();
                                oModelData.Attachments = [];
                                // MessageToast.show("Uploaded successfully");
                            }
                        },
                        error: function (e) {
                            // sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            that.getView().getModel("ProjectData").refresh(true);
                        }
                    });
                }
            },

            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");

                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }
                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },
            //Attachment as create deep entity call
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // oEvent.getSource().removeAllItems(); // not allowing multiple file upload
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
        });
    });
